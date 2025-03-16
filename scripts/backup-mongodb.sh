#!/bin/bash

# MongoDB Atlas Backup Script
# This script creates a backup of your MongoDB Atlas database

# Configuration
BACKUP_DIR="./backups/mongodb"
DATE=$(date +"%Y-%m-%d_%H-%M-%S")
BACKUP_FILENAME="blogit_backup_$DATE.gz"
MONGODB_URI=$(grep MONGODB_URI ./server/.env.production | cut -d '=' -f2-)
RETENTION_DAYS=30

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

echo "Starting MongoDB backup at $DATE"
echo "Backup will be saved to $BACKUP_DIR/$BACKUP_FILENAME"

# Extract connection details from URI
# Format: mongodb+srv://username:password@host/database
DB_USER=$(echo $MONGODB_URI | sed -n 's/.*:\/\/\([^:]*\):.*/\1/p')
DB_PASS=$(echo $MONGODB_URI | sed -n 's/.*:\/\/[^:]*:\([^@]*\).*/\1/p')
DB_HOST=$(echo $MONGODB_URI | sed -n 's/.*@\([^\/]*\)\/.*/\1/p')
DB_NAME=$(echo $MONGODB_URI | sed -n 's/.*\/\([^?]*\).*/\1/p')

# Perform the backup using mongodump
mongodump --uri="$MONGODB_URI" --gzip --archive="$BACKUP_DIR/$BACKUP_FILENAME"

# Check if backup was successful
if [ $? -eq 0 ]; then
  echo "Backup completed successfully"
  
  # Delete backups older than RETENTION_DAYS
  echo "Cleaning up backups older than $RETENTION_DAYS days"
  find "$BACKUP_DIR" -name "blogit_backup_*" -type f -mtime +$RETENTION_DAYS -delete
else
  echo "Backup failed"
  exit 1
fi

echo "Backup process completed at $(date +"%Y-%m-%d %H:%M:%S")" 