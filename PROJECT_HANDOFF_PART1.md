# JBM Buildcare Products - Project Handoff (Part 1)

## Overview

This project is a full-stack e-commerce platform for JBM Buildcare
Products.

### Stack

-   Next.js
-   React
-   TypeScript
-   Tailwind CSS
-   Express
-   Node.js
-   Prisma ORM
-   PostgreSQL
-   JWT
-   bcrypt
-   Zod

## Backend Structure

-   config
-   database
-   middlewares
-   modules/auth
-   shared
-   utils

## Authentication Completed

### Register

-   Validate with Zod
-   Check duplicate email
-   Hash password
-   Store user
-   Return safe user

### Login

-   Validate
-   Find user
-   Verify password
-   Generate access token
-   Generate refresh token
-   Store session
-   Return tokens

## Database

Models: - User - Session - PasswordReset - EmailVerification

## Next Tasks

1.  Global error handling
2.  JWT middleware
3.  Protected routes
4.  RBAC
5.  Refresh token
6.  Logout
7.  Email verification
8.  Forgot password
9.  Product module
10. Orders
11. Payments
12. Admin dashboard

## Note

Continue using layered architecture: Routes → Controllers → Services →
Prisma.
