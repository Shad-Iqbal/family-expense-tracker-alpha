-- Create family_invitations table
CREATE TABLE family_invitations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  family_id UUID REFERENCES families(id) ON DELETE CASCADE,
  invite_code VARCHAR(8) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL,
  invited_by TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired')),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '7 days'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  accepted_at TIMESTAMP WITH TIME ZONE,
  accepted_by TEXT
);

-- Create indexes for better performance
CREATE INDEX idx_family_invitations_family_id ON family_invitations(family_id);
CREATE INDEX idx_family_invitations_invite_code ON family_invitations(invite_code);
CREATE INDEX idx_family_invitations_email ON family_invitations(email);
CREATE INDEX idx_family_invitations_status ON family_invitations(status);
CREATE INDEX idx_family_invitations_expires_at ON family_invitations(expires_at);

-- Function to generate unique invite codes
CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS VARCHAR(8) AS $$
DECLARE
  v_code VARCHAR(8);
  v_exists BOOLEAN;
BEGIN
  LOOP
    -- Generate a 6-character alphanumeric code (uppercase)
    v_code := upper(substring(md5(random()::text) from 1 for 6));
    
    -- Check if code already exists
    SELECT EXISTS(SELECT 1 FROM family_invitations WHERE invite_code = v_code) INTO v_exists;
    
    -- If code doesn't exist, return it
    IF NOT v_exists THEN
      RETURN v_code;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to create invitation
CREATE OR REPLACE FUNCTION create_family_invitation(
  p_family_id UUID,
  p_email VARCHAR(255),
  p_invited_by TEXT
)
RETURNS TABLE(invite_code VARCHAR(8), expires_at TIMESTAMP WITH TIME ZONE) AS $$
DECLARE
  v_invite_code VARCHAR(8);
  v_expires_at TIMESTAMP WITH TIME ZONE;
BEGIN
  -- Generate unique invite code
  v_invite_code := generate_invite_code();
  v_expires_at := NOW() + INTERVAL '7 days';
  
  -- Insert invitation
  INSERT INTO family_invitations (
    family_id, invite_code, email, invited_by, expires_at
  ) VALUES (
    p_family_id, v_invite_code, p_email, p_invited_by, v_expires_at
  );
  
  RETURN QUERY SELECT v_invite_code, v_expires_at;
END;
$$ LANGUAGE plpgsql;

-- Function to validate and accept invitation
CREATE OR REPLACE FUNCTION accept_family_invitation(
  p_invite_code VARCHAR(8),
  p_user_id TEXT,
  p_user_name VARCHAR(255)
)
RETURNS TABLE(
  success BOOLEAN,
  family_id UUID,
  family_name VARCHAR(255),
  message TEXT
) AS $$
DECLARE
  v_invitation RECORD;
  v_family RECORD;
  v_member_exists BOOLEAN;
BEGIN
  -- Get invitation details
  SELECT * INTO v_invitation 
  FROM family_invitations 
  WHERE invite_code = p_invite_code;
  
  -- Check if invitation exists
  IF v_invitation IS NULL THEN
    RETURN QUERY SELECT false, NULL::UUID, NULL::VARCHAR(255), 'Invalid invitation code'::TEXT;
    RETURN;
  END IF;
  
  -- Check if invitation is expired
  IF v_invitation.expires_at < NOW() THEN
    RETURN QUERY SELECT false, NULL::UUID, NULL::VARCHAR(255), 'Invitation has expired'::TEXT;
    RETURN;
  END IF;
  
  -- Check if invitation is already accepted
  IF v_invitation.status = 'accepted' THEN
    RETURN QUERY SELECT false, NULL::UUID, NULL::VARCHAR(255), 'Invitation has already been accepted'::TEXT;
    RETURN;
  END IF;
  
  -- Get family details
  SELECT * INTO v_family 
  FROM families 
  WHERE id = v_invitation.family_id;
  
  -- Check if user is already a member
  SELECT EXISTS(
    SELECT 1 FROM family_members 
    WHERE family_id = v_invitation.family_id AND user_id = p_user_id
  ) INTO v_member_exists;
  
  IF v_member_exists THEN
    RETURN QUERY SELECT false, NULL::UUID, NULL::VARCHAR(255), 'You are already a member of this family'::TEXT;
    RETURN;
  END IF;
  
  -- Add user to family
  INSERT INTO family_members (
    family_id, user_id, name, role, created_at
  ) VALUES (
    v_invitation.family_id, p_user_id, p_user_name, 'member', NOW()
  );
  
  -- Mark invitation as accepted
  UPDATE family_invitations 
  SET status = 'accepted', accepted_at = NOW(), accepted_by = p_user_id
  WHERE invite_code = p_invite_code;
  
  RETURN QUERY SELECT true, v_family.id, v_family.name, 'Successfully joined family'::TEXT;
END;
$$ LANGUAGE plpgsql;

-- Function to clean up expired invitations
CREATE OR REPLACE FUNCTION cleanup_expired_invitations()
RETURNS INTEGER AS $$
DECLARE
  v_count INTEGER;
BEGIN
  UPDATE family_invitations 
  SET status = 'expired' 
  WHERE status = 'pending' AND expires_at < NOW();
  
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to automatically clean up expired invitations
CREATE OR REPLACE FUNCTION trigger_cleanup_expired_invitations()
RETURNS TRIGGER AS $$
BEGIN
  -- Clean up expired invitations when new invitations are created
  PERFORM cleanup_expired_invitations();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER cleanup_expired_invitations_trigger
  AFTER INSERT ON family_invitations
  FOR EACH ROW
  EXECUTE FUNCTION trigger_cleanup_expired_invitations();

-- Add RLS policies for family_invitations
ALTER TABLE family_invitations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view invitations they created
CREATE POLICY "Users can view invitations they created" ON family_invitations
  FOR SELECT USING (invited_by = auth.jwt() ->> 'sub');

-- Policy: Users can create invitations for families they admin
CREATE POLICY "Users can create invitations for families they admin" ON family_invitations
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM family_members 
      WHERE family_id = family_invitations.family_id 
        AND user_id = invited_by 
        AND role = 'admin'
    )
  );

-- Policy: Users can update invitations they created
CREATE POLICY "Users can update invitations they created" ON family_invitations
  FOR UPDATE USING (invited_by = auth.jwt() ->> 'sub');

-- Policy: Anyone can view invitations by code (for joining)
CREATE POLICY "Anyone can view invitations by code" ON family_invitations
  FOR SELECT USING (true);
