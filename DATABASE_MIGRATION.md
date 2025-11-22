# Database Migration & Management Guide

## Overview

This guide covers maintaining, scaling, and managing the College Furniture Hub database as it grows.

---

## Database Schema Reference

### Table: Universities
```sql
CREATE TABLE universities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  location TEXT NOT NULL,
  logo TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Used by:** University selection, filtering items by university, user communities

---

### Table: Profiles (Users)
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  university_id TEXT NOT NULL REFERENCES universities(id),
  avatar_url TEXT,
  bio TEXT,
  phone TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Used by:** User authentication, profile viewing, contact management

---

### Table: Items
```sql
CREATE TABLE items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  university_id TEXT NOT NULL REFERENCES universities(id),
  user_id UUID NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  condition TEXT NOT NULL CHECK (condition IN ('Like New', 'Good', 'Fair', 'Needs Love')),
  category TEXT NOT NULL CHECK (category IN ('Seating', 'Tables', 'Storage', 'Bedding', 'Lighting', 'Decor', 'Miscellaneous')),
  image_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  owner_name TEXT NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  reused_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  price DECIMAL(10, 2),
  location TEXT
);
```

**Used by:** Item listings, search, filtering, popularity tracking

---

### Table: Conversations
```sql
CREATE TABLE conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  item_title TEXT NOT NULL,
  item_image TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_message_at BIGINT DEFAULT 0
);
```

**Used by:** Chat system, conversation grouping

---

### Table: Messages
```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  timestamp BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Used by:** Chat messaging, message history

---

## Common Database Operations

### Backup & Restore

#### Create Manual Backup
```bash
# Using Supabase CLI
supabase db pull --db-url postgresql://...

# Or using pg_dump
pg_dump -h db.project.supabase.co \
  -U postgres \
  -d postgres \
  -F c \
  > backup.sql
```

#### Restore from Backup
```bash
# Using pg_restore
pg_restore -h db.project.supabase.co \
  -U postgres \
  -d postgres \
  backup.sql
```

---

### Monitor Database

#### Check Table Sizes
```sql
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

#### Check Slow Queries
```sql
SELECT query, calls, mean_time, max_time 
FROM pg_stat_statements 
ORDER BY mean_time DESC 
LIMIT 10;
```

#### Database Stats
```sql
SELECT 
  datname,
  pg_size_pretty(pg_database_size(datname)) as size
FROM pg_database
WHERE datname = 'postgres';
```

---

### Data Management

#### Archive Old Messages (1+ year)
```sql
-- Create archive table
CREATE TABLE messages_archive AS
SELECT * FROM messages
WHERE created_at < NOW() - INTERVAL '1 year';

-- Delete original
DELETE FROM messages
WHERE created_at < NOW() - INTERVAL '1 year';
```

#### Update View Counts
```sql
-- Reset view counts monthly
UPDATE items SET views_count = 0 WHERE created_at < NOW() - INTERVAL '1 month';
```

#### Mark Inactive Listings
```sql
-- Mark items as unavailable if no views in 30 days
UPDATE items 
SET is_available = FALSE 
WHERE updated_at < NOW() - INTERVAL '30 days' 
AND views_count = 0;
```

---

### Maintenance

#### Analyze Query Plans
```sql
-- For slow queries, see execution plan
EXPLAIN ANALYZE SELECT * FROM items WHERE university_id = 'stanford';
```

#### Vacuum & Analyze
```sql
VACUUM ANALYZE;  -- Clean up table space and update stats
```

#### Reindex Tables
```sql
REINDEX TABLE items;      -- Rebuild indexes
REINDEX INDEX idx_items_university_id;  -- Specific index
```

---

## Scaling Considerations

### When to Add Indexes

Add indexes when:
- Query execution time > 100ms
- Full table scans happening
- Same WHERE clause in many queries

```sql
-- Example: Frequent search by owner
CREATE INDEX idx_items_owner_name ON items(owner_name);

-- Composite index for common filter combo
CREATE INDEX idx_items_university_condition ON items(university_id, condition);
```

### When to Partition

Partition when:
- Single table > 100GB
- Millions of rows in frequently queried table
- Query performance degrading

```sql
-- Partition items by university for faster queries
CREATE TABLE items_partitioned (
  id UUID,
  university_id TEXT,
  -- ... other fields
) PARTITION BY LIST (university_id);

CREATE TABLE items_stanford PARTITION OF items_partitioned
  FOR VALUES IN ('stanford');
```

### When to Archive

Archive when:
- Messages table > 1GB
- Old listings never accessed
- Historical data infrequently queried

```sql
-- Archive messages older than 6 months
INSERT INTO messages_archive 
SELECT * FROM messages 
WHERE created_at < NOW() - INTERVAL '6 months';

DELETE FROM messages 
WHERE created_at < NOW() - INTERVAL '6 months';
```

---

## Connection Management

### Database Pooling

In Supabase dashboard:
1. **Database** → **Connection Pooling**
2. Set pool mode: **Transaction** (for web apps)
3. Recommended size: 10-20 connections
4. Max clients: 20

### Connection String

**With pooling (recommended for web):**
```
postgresql://user:password@db.region.supabase.co:6543/postgres?sslmode=require
```

**Direct connection (less scalable):**
```
postgresql://user:password@db.region.supabase.co:5432/postgres?sslmode=require
```

---

## Security & Compliance

### Enable SSL
```javascript
// Already configured in supabaseClient.ts
const supabase = createClient(url, key, {
  db: { schema: 'public' }
});
```

### Encrypt Sensitive Data
```sql
-- Enable transparent encryption for sensitive columns
ALTER TABLE profiles
ALTER COLUMN phone ENCRYPTED;
```

### Audit Logging
```sql
CREATE TABLE audit_log (
  id SERIAL PRIMARY KEY,
  table_name TEXT,
  action TEXT,
  old_data JSONB,
  new_data JSONB,
  changed_at TIMESTAMP DEFAULT NOW()
);

CREATE FUNCTION audit_trigger() RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_log (table_name, action, old_data, new_data)
  VALUES (TG_TABLE_NAME, TG_OP, row_to_json(OLD), row_to_json(NEW));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach to tables
CREATE TRIGGER items_audit AFTER UPDATE ON items FOR EACH ROW
EXECUTE FUNCTION audit_trigger();
```

---

## Disaster Recovery

### Backup Strategy

1. **Automated Daily Backups** (Supabase)
   - Retention: 30 days
   - Frequency: Daily

2. **Weekly Manual Backups**
   ```bash
   pg_dump -h db.project.supabase.co -U postgres -d postgres > weekly_backup.sql
   ```

3. **Monthly Full Backups**
   - Store in S3 or cold storage
   - Test restore process

### Recovery Procedure

1. **Point-in-Time Recovery (PIT)**
   - Contact Supabase support
   - Specify recovery timestamp
   - Database restored to specified point

2. **Full Database Restore**
   - Download backup
   - Create new database
   - Run pg_restore
   - Verify data integrity

---

## Monitoring Checklist

### Daily
- [ ] Monitor error logs
- [ ] Check connection count
- [ ] Verify backups completed

### Weekly
- [ ] Review slow queries
- [ ] Check table growth
- [ ] Analyze user trends

### Monthly
- [ ] Full backup test restore
- [ ] Security audit
- [ ] Capacity planning
- [ ] Update statistics (`ANALYZE`)

### Quarterly
- [ ] Review and optimize indexes
- [ ] Archive old data
- [ ] Update RLS policies if needed
- [ ] Performance tuning

---

## Troubleshooting

### High Disk Usage
```sql
-- Identify large tables
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename))
FROM pg_tables
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Solution: Archive old messages or delete inactive users
```

### Slow Queries
```sql
-- Enable slow query logging
ALTER SYSTEM SET log_min_duration_statement = 500;  -- Log queries > 500ms

-- Solution: Add indexes or optimize queries
```

### Connection Pool Exhaustion
```
Error: "sorry, too many clients already"

Solution: 
- Increase max connections in database.yml
- Reduce connection timeout
- Use connection pooling
- Close unused connections
```

### Out of Memory
```
Error: "Out of memory"

Solution:
- Archive old data
- Partition large tables
- Increase instance size
- Optimize queries
```

---

## Useful PostgreSQL Queries

### Find Missing Indexes
```sql
SELECT schemaname, tablename, attname, n_distinct, correlation
FROM pg_stats
WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
ORDER BY abs(correlation) DESC;
```

### Active Connections
```sql
SELECT datname, usename, count(*) FROM pg_stat_activity GROUP BY datname, usename;
```

### Table Statistics
```sql
SELECT * FROM pg_stat_user_tables ORDER BY seq_scan DESC LIMIT 10;
```

### Index Usage
```sql
SELECT schemaname, tablename, indexname, idx_scan 
FROM pg_stat_user_indexes 
ORDER BY idx_scan ASC;
```

---

## Performance Tuning Tips

1. **Add Indexes on Foreign Keys**
   ```sql
   CREATE INDEX idx_items_user_id ON items(user_id);
   ```

2. **Use Partial Indexes**
   ```sql
   CREATE INDEX idx_available_items ON items(created_at DESC) 
   WHERE is_available = TRUE;
   ```

3. **Optimize Common Queries**
   ```sql
   -- Before: Multiple queries
   SELECT * FROM items WHERE university_id = 'stanford';
   
   -- After: Cached result set
   ```

4. **Enable Query Cache**
   - Set `shared_buffers` to 25% of RAM
   - Set `work_mem` appropriately

---

## Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Supabase Management Guide](https://supabase.com/docs/guides/platform)
- [Database Performance Tuning](https://wiki.postgresql.org/wiki/Performance_Optimization)
- [PostgreSQL Security](https://www.postgresql.org/docs/current/sql-syntax.html)

---

**Keep your database healthy and performant!** 🗄️
