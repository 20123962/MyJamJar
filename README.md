1. Navigate to the frontend project:

2. Install dependencies:
    ```bash
    npm install
    ```
3. Configure .env.local:
    ```
    NEXT_PUBLIC_API_URL=http://myjamjar.com.au/v1
    NEXT_PUBLIC_API_TOKEN=<your_bearer_token_here>
    NEXT_PUBLIC_WORKSPACE_ID=tenant-pm-001
    NEXT_PUBLIC_INTEGRATION_NAME=NextJS-Client
    NEXT_PUBLIC_NASA_API_KEY=
    ```
4. Run the app:
    ```bash
    npm run dev
    ```

Then visit:

-   http://localhost:3000/users
-   http://localhost:3000/projects


App Overview
This application is using Laravel API to receive and manage data. Laravel provides the API while it's endpoints are tested with Postman.

This website includes the following features.

• User login and authentication
• Manage projects, checklists, comments, milestones, tags, and tasks.
• Create those following records by submitting a form.
• Edit and update those records after submission
• Deleting records from the database after submission.
• Implemented NASA API integration.
• Has a responsive desktop and mobile layout.

Hosting
I have chosen Cloudflare to host MyJamJar application. The reason for this decision was it’s simplicity and direct deployment from GitHub.

API Documentation
I used Laravel documentation provided in Blackboard to help me understand how endpoints and requests worked. I also used the documentation from postman to guide me through setting up Laravel in Postman application. I installed the Postman app for my desktop so it would be more efficient to access Laravel. I tested and fixed the Laravel endpoints by requesting each endpoint and reviewing the response and then fixing in Postman.

The endpoints includes these 4 request methods:
GET: Retrieve records
POST: Create records
PUT: Edit records
DELETE: Removes records.

Users only have access to this and must be signed in to use these features

Link to my GitHub Repository:
https://github.com/20123962/MyJamJar

Cloudflare's URL:
https://myjamjar.pages.dev/

Hosting Research:
https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/

URL to API Documentation:
https://documenter.getpostman.com/view/30237461/2sBY4HT3hk