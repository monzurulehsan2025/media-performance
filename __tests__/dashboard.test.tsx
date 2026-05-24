import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { expect, test, describe } from 'vitest';
import Dashboard from '../app/page';

describe('Media Platform EM Dashboard MVP', () => {
  // Test 1: Page Title Rendering
  test('renders the dashboard header title', () => {
    render(<Dashboard />);
    const headerTitle = screen.getByRole('heading', { level: 1, name: /Media Platform/i });
    expect(headerTitle).toBeDefined();
  });

  // Test 2: KPI Summary Cards
  test('renders key telemetry metrics cards with initial values', () => {
    render(<Dashboard />);
    expect(screen.getByText('119ms')).toBeDefined();
    expect(screen.getByText('1.82s')).toBeDefined();
    expect(screen.getByText('3.84%')).toBeDefined();
    expect(screen.getByText('99.98%')).toBeDefined();
  });

  // Test 3: Tab Switching
  test('switches tabs and displays slowest endpoints', () => {
    render(<Dashboard />);
    // Initial tab content
    expect(screen.getByText('GraphQL API Route Latency (cached on Edge)')).toBeDefined();
    
    // Switch tab
    const tabButton = screen.getByRole('button', { name: /Slowest Endpoints/i });
    fireEvent.click(tabButton);
    
    // Checked if slowest endpoints list is shown
    expect(screen.getByText('graphql/query/getUserSubscription')).toBeDefined();
    expect(screen.getByText('220ms')).toBeDefined();
  });

  // Test 4: Deploy Simulator Workflow
  test('triggers deployment simulation when clicking build button', () => {
    render(<Dashboard />);
    const deployButton = screen.getByRole('button', { name: /Deploy to Production/i });
    fireEvent.click(deployButton);
    
    // Button changes text to indicate build state
    expect(screen.getByRole('button', { name: /Building Pipeline.../i })).toBeDefined();
    // Console shows starting logs
    expect(screen.getByText(/START: Deployment triggered/i)).toBeDefined();
  });

  // Test 5: Incident Resolution Workflow
  test('resolves active incidents and updates dashboard telemetry metrics incrementally', () => {
    render(<Dashboard />);
    
    // Initially has 2 active incidents, showing Degraded Performance
    expect(screen.getByText('Degraded Performance')).toBeDefined();
    
    // Find resolve buttons for the unresolved incidents
    let resolveButtons = screen.getAllByRole('button', { name: /Resolve Issue/i });
    expect(resolveButtons.length).toBe(2);
    
    // Resolve the first incident
    fireEvent.click(resolveButtons[0]);
    
    // System status should update to "Issues Detected" (1 active remaining)
    expect(screen.getByText('Issues Detected')).toBeDefined();
    
    // Get fresh list of unresolved buttons
    resolveButtons = screen.getAllByRole('button', { name: /Resolve Issue/i });
    expect(resolveButtons.length).toBe(1);
    
    // Resolve the second incident
    fireEvent.click(resolveButtons[0]);
    
    // System status should update to healthy "All Systems Operational" (0 active remaining)
    expect(screen.getByText('All Systems Operational')).toBeDefined();
    // Resolved incident status should now be shown as Resolved
    const resolvedIndicators = screen.getAllByText('✔ Resolved');
    expect(resolvedIndicators.length).toBe(3); // All 3 incidents are now resolved (including the 1 pre-resolved one)
  });
});
