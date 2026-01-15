# 🌲 Forest BD Viewer - Features Documentation

This document outlines the key features and technical capabilities implemented in the **Forest BD Viewer** application.

## 🏗 Infrastructure & DevOps
- **Full Dockerization**: Entire stack runs in Docker Compose (Frontend, Backend, PostgreSQL/PostGIS, Redis).
- **Hot Reload (Dev Mode)**: Configured with volume mapping and polling for real-time code updates during development.
- **Geospatial Database**: PostgreSQL 14 with **PostGIS** extension for advanced spatial indexing and queries.
- **Fast Caching**: Redis integration for session management and refresh token invalidation.

## 🔐 Authentication & Security
- **JWT-based System**: Secure access with short-lived `accessToken` (15m) and long-lived `refreshToken` (7d).
- **Secure Persistence**: Tokens stored in `localStorage` with automatic session validation on app initialization.
- **Password Safety**: Robust hashing using `bcrypt` (10 rounds).
- **Route Protection**: Higher-order components and context-based guards to protect sensitive map data.
- **State Persistence**: User-specific `mapState` (longitude, latitude, zoom, active filters) saved in the database and restored upon login.

- **Hierarchical Drill-Down**: Interactive click-to-zoom navigation flow:
  - **Click Region** ➔ Auto-zooms, highlights selection, and loads relevant departments.
  - **Click Department** ➔ Auto-zooms, highlights selection, and loads relevant communes.
  - **Click Commune** ➔ Auto-zooms, highlights selection, and loads targeted forest data.
- **Dynamic Layer Filtering**: Uses MapLibre filters to highlight selected geographical zones while dimming inactive ones.
- **Zoom-Based Layer Visibility**: Automatic visibility toggle (Regions ➔ Departments ➔ Communes ➔ Forest) to maintain visual clarity.
- **Interactive Popups**: Hover and click interactions on forest polygons to view tree species, surface area, density, and age class.
- **Spatial Analysis**: High-performance PostGIS backend for "relevant zone" loading, identifying data within specific commune boundaries.

## 📊 Data & Analytics
- **Forest Inventory**: Detailed polygons with metadata like tree species, surface area, and density.
- **Advanced Filtering**: 
  - Filter forest data by species (e.g., Chêne, Hêtre, Pin).
  - Surface area range filtering.
- **Dynamic Legend**: Interactive legend that reflects the current forest species and their assigned colors.
- **Global Error Handling**: Backend filters and frontend links to capture and log every GraphQL operation failure.

- **NestJS + Apollo Server**: Type-safe GraphQL API with a strictly modular architecture.
- **Service-Oriented Design**: Business logic decoupled from resolvers for testability and reuse.
- **Robust Persistence**: TypeORM with PostGIS for spatial data; Redis for caching and session management.
- **Optimized Spatial Fetching**: Direct GeoJSON generation from SQL (`ST_AsGeoJSON`) to minimize serialization overhead.
- **Scalable Indexing**: Database schema optimized with GIST indices for high-speed spatial intersections.

## 🎨 User Experience
- **Modern UI**: Clean, responsive interface built with Tailwind CSS.
- **Dark Mode Support**: UI adapts to system preferences for comfortable mapping.
- **Interactive Header**: Direct logout and user profile management.
- **Real-time Synchronization**: Frontend stores (Zustand) synchronized with Apollo Client cache.
