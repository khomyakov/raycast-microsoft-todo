# Microsoft To Do for Raycast

A Raycast extension to manage your Microsoft To Do tasks.

## Features

- 📋 **View Tasks** - See all tasks in your inbox with due dates and status
- ➕ **Create Task** - Quickly add new tasks with optional notes and due dates
- ✅ **Mark Complete** - Toggle task completion status
- 🗑️ **Delete Tasks** - Remove tasks you no longer need

## Setup

### 1. Register an Azure Application

1. Go to [Azure Portal](https://portal.azure.com) → **App registrations** → **New registration**
2. Configure:
   - **Name**: "Raycast Microsoft To Do"
   - **Supported account types**: "Accounts in any organizational directory and personal Microsoft accounts"
   - **Redirect URI**: Select "Public client/native" → `https://raycast.com/redirect/extension`
3. Copy the **Application (client) ID**
4. Go to **API permissions** → **Add a permission** → **Microsoft Graph** → **Delegated** → Add `Tasks.ReadWrite`

### 2. Install & Configure

1. Clone this repository
2. Run `npm install`
3. Run `npm run dev` to start the extension in Raycast
4. When prompted, enter your Azure Application (client) ID

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Lint code
npm run lint
```

## License

MIT
