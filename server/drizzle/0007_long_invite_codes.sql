DO $$
DECLARE
  row record;
  next text;
BEGIN
  FOR row IN SELECT id FROM trips LOOP
    LOOP
      SELECT string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + get_byte(uuid_send(gen_random_uuid()), 0) % 32, 1), '')
        INTO next FROM generate_series(1, 10);
      EXIT WHEN NOT EXISTS (SELECT 1 FROM invite_codes WHERE code = next);
    END LOOP;
    INSERT INTO invite_codes (code) VALUES (next);
    UPDATE trips SET invite_code = next WHERE id = row.id;
  END LOOP;
END $$;
