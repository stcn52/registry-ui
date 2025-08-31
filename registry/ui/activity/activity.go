package activity

import (
	"context"
	"encoding/json"
	"sync"
	"time"
)

// ActivityType represents the type of activity
type ActivityType string

const (
	ActivityPush    ActivityType = "push"
	ActivityPull    ActivityType = "pull"
	ActivityDelete  ActivityType = "delete"
	ActivityCleanup ActivityType = "cleanup"
)

// Activity represents a registry activity
type Activity struct {
	Repository string       `json:"repository"`
	Tag        string       `json:"tag"`
	Action     ActivityType `json:"action"`
	Timestamp  time.Time    `json:"timestamp"`
	UserAgent  string       `json:"user_agent,omitempty"`
	RemoteAddr string       `json:"remote_addr,omitempty"`
}

// ActivityStore stores recent activities
type ActivityStore struct {
	activities []Activity
	maxSize    int
	mutex      sync.RWMutex
}

// NewActivityStore creates a new activity store
func NewActivityStore(maxSize int) *ActivityStore {
	if maxSize <= 0 {
		maxSize = 100
	}
	return &ActivityStore{
		activities: make([]Activity, 0, maxSize),
		maxSize:    maxSize,
	}
}

// Add adds a new activity to the store
func (s *ActivityStore) Add(activity Activity) {
	s.mutex.Lock()
	defer s.mutex.Unlock()

	// Set timestamp if not provided
	if activity.Timestamp.IsZero() {
		activity.Timestamp = time.Now()
	}

	// Add to the beginning of the slice (most recent first)
	s.activities = append([]Activity{activity}, s.activities...)

	// Trim to max size
	if len(s.activities) > s.maxSize {
		s.activities = s.activities[:s.maxSize]
	}
}

// GetRecent returns the most recent activities
func (s *ActivityStore) GetRecent(limit int) []Activity {
	s.mutex.RLock()
	defer s.mutex.RUnlock()

	if limit <= 0 || limit > len(s.activities) {
		limit = len(s.activities)
	}

	result := make([]Activity, limit)
	copy(result, s.activities[:limit])
	return result
}

// GetAll returns all stored activities
func (s *ActivityStore) GetAll() []Activity {
	s.mutex.RLock()
	defer s.mutex.RUnlock()

	result := make([]Activity, len(s.activities))
	copy(result, s.activities)
	return result
}

// Clear clears all activities
func (s *ActivityStore) Clear() {
	s.mutex.Lock()
	defer s.mutex.Unlock()
	s.activities = s.activities[:0]
}

// ActivityTracker tracks registry activities
type ActivityTracker struct {
	store *ActivityStore
}

// NewActivityTracker creates a new activity tracker
func NewActivityTracker(maxActivities int) *ActivityTracker {
	return &ActivityTracker{
		store: NewActivityStore(maxActivities),
	}
}

// LogPush logs a push activity
func (t *ActivityTracker) LogPush(ctx context.Context, repository, tag, userAgent, remoteAddr string) {
	activity := Activity{
		Repository: repository,
		Tag:        tag,
		Action:     ActivityPush,
		Timestamp:  time.Now(),
		UserAgent:  userAgent,
		RemoteAddr: remoteAddr,
	}
	t.store.Add(activity)
}

// LogPull logs a pull activity
func (t *ActivityTracker) LogPull(ctx context.Context, repository, tag, userAgent, remoteAddr string) {
	activity := Activity{
		Repository: repository,
		Tag:        tag,
		Action:     ActivityPull,
		Timestamp:  time.Now(),
		UserAgent:  userAgent,
		RemoteAddr: remoteAddr,
	}
	t.store.Add(activity)
}

// LogDelete logs a delete activity
func (t *ActivityTracker) LogDelete(ctx context.Context, repository, tag, userAgent, remoteAddr string) {
	activity := Activity{
		Repository: repository,
		Tag:        tag,
		Action:     ActivityDelete,
		Timestamp:  time.Now(),
		UserAgent:  userAgent,
		RemoteAddr: remoteAddr,
	}
	t.store.Add(activity)
}

// LogCleanup logs a cleanup activity
func (t *ActivityTracker) LogCleanup(ctx context.Context, operation, details, userAgent, remoteAddr string) {
	activity := Activity{
		Repository: operation,  // Use repository field to store operation type
		Tag:        details,    // Use tag field to store details
		Action:     ActivityCleanup,
		Timestamp:  time.Now(),
		UserAgent:  userAgent,
		RemoteAddr: remoteAddr,
	}
	t.store.Add(activity)
}

// GetRecentActivities returns recent activities
func (t *ActivityTracker) GetRecentActivities(limit int) []Activity {
	return t.store.GetRecent(limit)
}

// GetAllActivities returns all activities
func (t *ActivityTracker) GetAllActivities() []Activity {
	return t.store.GetAll()
}

// ActivityItem represents the JSON response format for activities
type ActivityItem struct {
	Repository string `json:"repository"`
	Tag        string `json:"tag"`
	Action     string `json:"action"`
	Timestamp  string `json:"timestamp"`
}

// ToActivityItems converts activities to response format
func ToActivityItems(activities []Activity) []ActivityItem {
	items := make([]ActivityItem, len(activities))
	for i, activity := range activities {
		items[i] = ActivityItem{
			Repository: activity.Repository,
			Tag:        activity.Tag,
			Action:     string(activity.Action),
			Timestamp:  activity.Timestamp.Format(time.RFC3339),
		}
	}
	return items
}

// MarshalJSON implements json.Marshaler for Activity
func (a Activity) MarshalJSON() ([]byte, error) {
	return json.Marshal(ActivityItem{
		Repository: a.Repository,
		Tag:        a.Tag,
		Action:     string(a.Action),
		Timestamp:  a.Timestamp.Format(time.RFC3339),
	})
}