#!/bin/sh
set -eu

env_file=${1:-/etc/doka/backup.env}
dir=${BACKUP_DIR:-/var/backups/doka}
keep=${BACKUP_DAYS:-14}
image=postgis/postgis:17-3.5
name="doka-$(date -u +%Y-%m-%dT%H%M).dump"

mkdir -p "$dir"
docker run --rm --env-file "$env_file" -v "$dir:/backups" "$image" \
  sh -c "pg_dump --format=custom --no-owner \"\$DATABASE_URL\" > /backups/$name.part && pg_restore --list /backups/$name.part > /dev/null && mv /backups/$name.part /backups/$name"
find "$dir" -name 'doka-*.dump' -mtime "+$keep" -delete

if grep -q '^BACKUP_S3_BUCKET=.' "$env_file"; then
  docker run --rm --env-file "$env_file" -v "$dir:/backups:ro" --entrypoint sh amazon/aws-cli \
    -c "aws s3 cp /backups/$name \"s3://\$BACKUP_S3_BUCKET/$name\" \${BACKUP_S3_ENDPOINT:+--endpoint-url \"\$BACKUP_S3_ENDPOINT\"} --only-show-errors"
fi

echo "backup $name done"
