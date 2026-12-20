# WebDev Chapter 6

Use Node 22. Run npm ci and npm start with DATABASE_CONNECTION_STRING set to a dedicated local or Atlas MongoDB connection. The app uses webdev_ch6 and seeds demo records on empty collections. Only use disposable class data because the grading API provides public CRUD. Visit /lab6/status to verify the connection.

Run npm run typecheck and npm test. The integration suite starts an isolated MongoDB process and disconnects and reconnects between writes and reads.

Deploy render.yaml as a new free service from ch6. Supply the connection string as a secret on Render. Configure the client preview variable NEXT_PUBLIC_HTTP_SERVER with the resulting HTTPS origin.
