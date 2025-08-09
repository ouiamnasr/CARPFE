@echo off
echo Starting development server with environment variables...

REM Set environment variables for development
set MONGODB_URI=mongodb://localhost:27017/carpfe
set JWT_SECRET=your_jwt_secret_key_here_change_in_production
set JWT_EXPIRES_IN=7d
set NODE_ENV=development
set PORT=5001
set CLIENT_URL=http://localhost:5173

REM Cloudinary configuration - REPLACE WITH YOUR ACTUAL VALUES
set CLOUDINARY_CLOUD_NAME=your_real_cloud_name_here
set CLOUDINARY_API_KEY=your_real_api_key_here
set CLOUDINARY_API_SECRET=your_real_api_secret_here

REM Stripe configuration for payments - set your keys in a local .env (do not commit real keys)
set STRIPE_SECRET_KEY=your_stripe_secret_key
set STRIPE_WEBHOOK_SECRET=your_webhook_secret

REM PayPal configuration - Configuration PayPal Sandbox
set PAYPAL_CLIENT_ID=your_paypal_client_id
set PAYPAL_CLIENT_SECRET=your_paypal_client_secret
set PAYPAL_MODE=sandbox

REM Email configuration for notifications
set SMTP_HOST=smtp.gmail.com
set SMTP_PORT=587
set SMTP_USER=your_email@gmail.com
set SMTP_PASSWORD=your_app_password_here
set EMAIL_ENABLED=true

REM SMS configuration (Twilio)
set TWILIO_ACCOUNT_SID=your_twilio_account_sid
set TWILIO_AUTH_TOKEN=your_twilio_auth_token
set TWILIO_PHONE_NUMBER=+33xxxxxxxxx
set SMS_ENABLED=false

echo Environment variables set
echo Starting server on port %PORT%...

npm run dev

pause 