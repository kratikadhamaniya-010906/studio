# **App Name**: SERCS: Smart Emergency Response & Coordination System

## Core Features:

- SOS Activation & Location Sharing: Victim can press a large SOS button to automatically share their location and vitals.
- Automated Hospital Matching: AI tool uses emergency type and real-time bed availability to automatically select the nearest appropriate hospital.
- Green Corridor Traffic Preemption: Simulates traffic signal manipulation to create a clear path for the ambulance, using V2X communication.
- Real-time Ambulance Tracking: Sync ambulance GPS coordinates every 1 second to the hospital dashboard using Firebase Realtime Database.
- Hospital Bed Availability Ticker: Real-time display of available beds and specialties in nearby hospitals for ambulance personnel.
- Live Triage Board: Hospital ER portal displaying incoming patients with color-coded severity and live vitals.
- Incident Data Archiving: Securely archive incident data after patient handover, ensuring compliance and privacy.

## Style Guidelines:

- Primary color: Emergency Red (#D32F2F) for critical alerts, in line with Material Design 3 'Critical Alert' theme.
- Secondary color: Medical Blue (#1976D2) to provide contrast and convey trustworthiness.
- Background color: Very light desaturated red (#FBE2E2). Lighter shades improve visibility and contrast for accessibility, in accordance with the 'Critical Alert' theme.
- Body and headline font: 'Inter', a grotesque-style sans-serif, with a modern, machined, objective, neutral look.
- Use clear and recognizable icons for quick identification of emergency types and hospital specialties.
- Design a one-handed navigation for ambulance drivers, with large touch targets (min 48dp) for ease of use.
- Subtle animations for real-time data updates, such as hospital bed availability and ambulance GPS tracking.