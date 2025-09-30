# My Opus App

A React Native/Expo application with Supabase backend integration.

## Features

- 🔐 User authentication (sign up, sign in, sign out)
- 📱 Cross-platform mobile app (iOS, Android, Web)
- 🗄️ Supabase database integration
- 📁 File storage capabilities
- 🎨 Modern UI components

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Supabase account

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Supabase Configuration

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Create a new project
3. Get your project URL and anon key from Settings > API
4. Copy `env.example` to `.env` and fill in your credentials:

```bash
cp env.example .env
```

Edit `.env`:
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Database Setup

Run this SQL in your Supabase SQL editor to create the profiles table:

```sql
-- Create profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE handle_new_user();
```

### 4. Storage Setup

1. Go to Storage in your Supabase dashboard
2. Create a new bucket called `avatars` (or any name you prefer)
3. Set the bucket to public if you want public access to uploaded files

### 5. Run the App

```bash
npm start
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   └── AuthScreen.tsx  # Authentication screen
├── hooks/              # Custom React hooks
│   └── useAuth.ts      # Authentication state management
├── lib/                # Library configurations
│   └── supabase.ts     # Supabase client setup
├── screens/            # App screens
├── services/           # Business logic services
│   └── database.ts     # Database operations
├── types/              # TypeScript type definitions
└── utils/              # Utility functions
```

## Usage Examples

### Authentication

```tsx
import { useAuth } from '../hooks/useAuth'

function MyComponent() {
  const { user, signIn, signOut } = useAuth()
  
  if (!user) {
    return <AuthScreen />
  }
  
  return (
    <View>
      <Text>Welcome, {user.email}!</Text>
      <Button onPress={signOut} title="Sign Out" />
    </View>
  )
}
```

### Database Operations

```tsx
import { DatabaseService } from '../services/database'

// Get user profile
const profile = await DatabaseService.getProfile(userId)

// Update profile
await DatabaseService.updateProfile(userId, {
  full_name: 'John Doe'
})

// Generic table operations
const users = await DatabaseService.getRows('users', '*', { active: true })
```

### File Upload

```tsx
import { DatabaseService } from '../services/database'

// Upload file
const filePath = await DatabaseService.uploadFile(
  'avatars',
  `user-${userId}/avatar.jpg`,
  fileBlob
)

// Get public URL
const publicUrl = await DatabaseService.getFileUrl('avatars', filePath)
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `EXPO_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key | Yes |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
