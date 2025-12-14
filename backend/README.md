# VoiceScribe Backend

This is the backend server for VoiceScribe cloud synchronization.

## Setup

1.  Install dependencies:
    ```bash
    npm install
    ```

2.  Create a `.env` file in this directory (or update the existing one):
    ```
    PORT=3000
    # Replace with your MongoDB Atlas connection string
    MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/talknote?retryWrites=true&w=majority
    ```

3.  Start the server:
    ```bash
    npm run dev
    ```

## Getting MongoDB Atlas Connection String

1.  Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2.  Create a Cluster (the free tier is fine).
3.  Click **Connect** on your cluster.
4.  Choose **Drivers**.
5.  Copy the connection string.
6.  Replace `<password>` with your database user password.
7.  Paste it into `backend/.env`.

## API Endpoints

*   `POST /api/transcripts`: Sync transcripts (upsert).
*   `GET /api/transcripts`: Fetch all transcripts.
*   `POST /api/upload-audio`: Upload an audio file.

## Notes

*   Ensure MongoDB is running locally or update `MONGODB_URI` to point to your Atlas cluster.
*   Audio files are stored in the `uploads` directory.
