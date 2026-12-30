Firebase Authentication is Google’s sign-in service for mobile and web apps, best suited to teams already using Firebase.

## Plans
- Spark: no cost, up to 50,000 monthly active users, 50 for SAML or OIDC. No phone sign-in. With Identity Platform, 3,000 daily active users.
- Blaze: pay as you go. The first 50,000 monthly active users are free, then Google Cloud pricing. Phone sign-in is billed per SMS. New accounts may get $300 in credit.

Daily email limits:
- Address verification: 1,000 on Spark, 100,000 on Blaze
- Password reset: 150 on Spark, 10,000 on Blaze
- Email link sign-in: 5 on Spark, 25,000 on Blaze
- Address change: 1,000 on Spark, 10,000 on Blaze

## Features and where they start
- Email and password sign-in: Spark
- Email link sign-in: Spark, 5 emails a day
- Password reset and verification emails: Spark
- Sender name, from, reply-to and subject: editable, plan limits not stated
- Own sender domain: set by DNS, up to 24 hours
- Own SMTP server: supported, plan limits not stated
- Action links to send with your own provider: Admin SDK
- SAML and OIDC: Spark, 50 users
- Phone sign-in: Blaze

## Connects with
- Firebase Extensions, including Trigger Email, shuts down March 31, 2027. Deployed ones keep running but can’t be installed, edited, updated or removed after that (extensions.dev, December 2026).
- Cloud Functions need the Blaze plan and aren’t available on Spark.

SDKs for iOS, Android, web, C++ and Unity. FirebaseUI offers open source sign-in screens. SMTP takes a host, port, user and password.

## Good at
- 50,000 free monthly users
- Own SMTP server and own domain are both supported
- High email limits on Blaze
- Works closely with other Firebase products

## Weak spots
- 5 sign-in links a day on Spark is only enough for testing
- Only the password reset email lets you edit the message body
- Costs past the free users sit on Google Cloud’s price list
- No phone sign-in on Spark

## Not found
Email open or bounce reports, an HTML template editor.

## Checked in the docs, December 2026
- An email link opened on another device asks for the address again, to prevent session fixation.

Source: https://firebase.google.com/products/auth, https://firebase.google.com/pricing, https://firebase.google.com/docs/auth/limits, December 2026
