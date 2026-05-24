'use client';

import React, { useState, useEffect, useRef } from 'react';
import styles from './page.module.css';

// Type definitions for clarity
interface Incident {
  id: string;
  title: string;
  severity: 'warning' | 'danger' | 'success';
  status: 'Active' | 'Monitoring' | 'Resolved';
  description: string;
  age: string;
  affectedSystem: string;
}

interface EndpointLatency {
  name: string;
  latencyMs: number;
  cacheHitRate: number;
  callsPerMin: number;
}

export default function Dashboard() {
  // --- 1. Mock Data ---
  const [incidents, setIncidents] = useState<Incident[]>([
    {
      id: 'inc-102',
      title: 'Headless WP GraphQL API latency spike',
      severity: 'danger',
      status: 'Active',
      description: 'GraphQL queries hitting node backend exceed 400ms threshold due to unindexed custom post metadata queries in WordPress database.',
      age: '12m ago',
      affectedSystem: 'WordPress Engine / Apollo Graph Gateway',
    },
    {
      id: 'inc-101',
      title: 'Affiliate URL redirection timeout',
      severity: 'warning',
      status: 'Monitoring',
      description: 'Redirect handler returning intermittent 504 Gateway Timeouts during Peak Activity hourly sync on affiliate links.',
      age: '45m ago',
      affectedSystem: 'Vercel Edge Handler (Affiliate Stack)',
    },
    {
      id: 'inc-100',
      title: 'GraphQL fragment mismatch on subscription wall',
      severity: 'success',
      status: 'Resolved',
      description: 'Checkout flows failed to load pricing fragments due to cache mismatch. Fixed by rolling back Apollo federation schema update.',
      age: '3h ago',
      affectedSystem: 'Apollo Gateway / Stripe Webhook Integration',
    }
  ]);

  const endpointLatencies: EndpointLatency[] = [
    { name: 'graphql/query/getArticleBySlug', latencyMs: 84, cacheHitRate: 99.4, callsPerMin: 14200 },
    { name: 'graphql/query/getMenuLayout', latencyMs: 38, cacheHitRate: 99.9, callsPerMin: 22800 },
    { name: 'graphql/query/getRelatedArticles', latencyMs: 142, cacheHitRate: 94.2, callsPerMin: 9800 },
    { name: 'graphql/query/getUserSubscription', latencyMs: 220, cacheHitRate: 0.0, callsPerMin: 1200 }, // Live API, bypasses cache
    { name: 'graphql/query/getAdPlacements', latencyMs: 95, cacheHitRate: 98.1, callsPerMin: 18500 },
  ];

  // --- 2. State Management ---
  const [activeTab, setActiveTab] = useState<'latency' | 'endpoints'>('latency');
  
  // Pipeline deployment state
  const [buildStatus, setBuildStatus] = useState<'Idle' | 'Building' | 'Success' | 'Failed'>('Idle');
  const [buildProgress, setBuildProgress] = useState<number>(0);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    '[2026-05-24 18:00:12] v1.42.0 deployed to production.',
    '[2026-05-24 18:00:14] Edge cache warmed successfully. Average LCP improved by 14%.'
  ]);
  
  // Stats summary computed based on incident state
  const activeIncidentCount = incidents.filter(i => i.status !== 'Resolved').length;
  const mttrValue = activeIncidentCount > 1 ? '34.2m' : activeIncidentCount === 1 ? '24.5m' : '18.1m';
  const systemStatusText = activeIncidentCount > 1 ? 'Degraded Performance' : activeIncidentCount === 1 ? 'Issues Detected' : 'All Systems Operational';

  // Console auto scroll
  const consoleEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (consoleEndRef.current && typeof consoleEndRef.current.scrollIntoView === 'function') {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [consoleLogs]);

  // --- 3. Interactive Workflows ---
  
  // Acknowledge incident: move status from Active -> Monitoring
  const handleAcknowledge = (id: string) => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id === id) {
        return {
          ...inc,
          status: 'Monitoring',
          severity: 'warning'
        };
      }
      return inc;
    }));
    
    // Log to pipeline console
    const timestamp = new Date().toLocaleTimeString();
    setConsoleLogs(prev => [...prev, `[${timestamp}] INFO: Incident ${id} acknowledged by Engineering Manager.`]);
  };

  // Resolve incident: move status -> Resolved
  const handleResolve = (id: string) => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id === id) {
        return {
          ...inc,
          status: 'Resolved',
          severity: 'success',
          age: 'Just now'
        };
      }
      return inc;
    }));
    
    // Log to pipeline console
    const timestamp = new Date().toLocaleTimeString();
    setConsoleLogs(prev => [
      ...prev,
      `[${timestamp}] SUCCESS: Incident ${id} resolved. Initiating cache flush...`,
      `[${timestamp}] INFO: Cache invalidated on Vercel Edge. Re-warming routes.`
    ]);
  };

  // Trigger Deployment Simulator
  const triggerDeployment = () => {
    if (buildStatus === 'Building') return;
    
    setBuildStatus('Building');
    setBuildProgress(0);
    
    const timestamp = new Date().toLocaleTimeString();
    setConsoleLogs(prev => [
      ...prev,
      `[${timestamp}] START: Deployment triggered via EM Dashboard.`,
      `[${timestamp}] INFO: Fetching repository commits...`,
      `[${timestamp}] INFO: Triggered by Cara McKee (Engineering Director).`,
      `[${timestamp}] BUILD: Running TypeScript verification...`
    ]);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      setBuildProgress(progress);
      
      const currentTime = new Date().toLocaleTimeString();
      
      if (progress === 20) {
        setConsoleLogs(prev => [...prev, `[${currentTime}] BUILD: Webpack configuration parsed.`]);
      } else if (progress === 40) {
        setConsoleLogs(prev => [...prev, `[${currentTime}] BUILD: Compiling Next.js routes...`]);
      } else if (progress === 60) {
        setConsoleLogs(prev => [...prev, `[${currentTime}] LINT: Running ESLint syntax verification...`]);
      } else if (progress === 80) {
        setConsoleLogs(prev => [...prev, `[${currentTime}] BUILD: Optimizing images and pre-rendering HTML...`]);
      } else if (progress === 100) {
        setBuildStatus('Success');
        setConsoleLogs(prev => [
          ...prev,
          `[${currentTime}] SUCCESS: Build completed in 3.4 seconds.`,
          `[${currentTime}] DEPLOY: Uploading files to Vercel CDN...`,
          `[${currentTime}] DEPLOY: Edge cache invalidated and updated. version v1.42.1 is now LIVE!`
        ]);
        clearInterval(interval);
      }
    }, 800);
  };

  // SVGs as inline components for robustness
  const Icons = {
    Performance: () => (
      <svg className={`${styles.kpiIcon} ${styles.kpiIconSuccess}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24" height="24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    Vitals: () => (
      <svg className={styles.kpiIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24" height="24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    Monetization: () => (
      <svg className={styles.kpiIcon} fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24" height="24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    Reliability: () => (
      <svg className={`${styles.kpiIcon} ${activeIncidentCount > 0 ? styles.kpiIconWarning : styles.kpiIconSuccess}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" width="24" height="24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    )
  };

  return (
    <div className={styles.page}>
      
      {/* HEADER SECTION */}
      <header className={styles.header}>
        <div className={styles.headerInfo}>
          <h1>Media Platform</h1>
          <div className={styles.headerSubtitle}>
            <span className={activeIncidentCount > 0 ? styles.pulsingDotDanger : styles.pulsingDot}></span>
            <span>{systemStatusText}</span>
            <span style={{ color: 'var(--text-muted)' }}>•</span>
            <span className={styles.badge + ' ' + styles.badgeNeutral}>Engineering Manager - Media</span>
          </div>
        </div>
        <div className={styles.headerActions}>
          <button 
            className={styles.btn + ' ' + styles.btnPrimary}
            onClick={triggerDeployment}
            disabled={buildStatus === 'Building'}
          >
            {buildStatus === 'Building' ? 'Building Pipeline...' : 'Deploy to Production'}
          </button>
        </div>
      </header>

      {/* 4-KPI TELEMETRY GRID */}
      <section className={styles.kpiGrid}>
        
        {/* KPI 1: Latency & Cache */}
        <div className={`${styles.kpiCard} ${styles.kpiCardSuccess}`}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiTitle}>Headless WP GraphQL</span>
            <Icons.Performance />
          </div>
          <div className={styles.kpiBody}>
            <span className={styles.kpiValue}>119ms</span>
            <span className={`${styles.kpiTrend} ${styles.kpiTrendUp}`}>-14%</span>
          </div>
          <div className={styles.kpiFooter}>
            <span>Edge Cache Hit: <b>98.2%</b></span>
            <span>Target &lt; 200ms</span>
          </div>
        </div>

        {/* KPI 2: Core Web Vitals */}
        <div className={`${styles.kpiCard} ${styles.kpiCardSuccess}`}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiTitle}>Largest Contentful Paint</span>
            <Icons.Vitals />
          </div>
          <div className={styles.kpiBody}>
            <span className={styles.kpiValue}>1.82s</span>
            <span className={`${styles.kpiTrend} ${styles.kpiTrendUp}`}>-0.1s</span>
          </div>
          <div className={styles.kpiFooter}>
            <span>CLS: <b>0.04</b> (Good)</span>
            <span>Target &lt; 2.5s</span>
          </div>
        </div>

        {/* KPI 3: Monetization Success */}
        <div className={`${styles.kpiCard} ${styles.kpiCardSuccess}`}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiTitle}>Monetization Flow</span>
            <Icons.Monetization />
          </div>
          <div className={styles.kpiBody}>
            <span className={styles.kpiValue}>3.84%</span>
            <span className={`${styles.kpiTrend} ${styles.kpiTrendUp}`}>+0.42%</span>
          </div>
          <div className={styles.kpiFooter}>
            <span>Ad eCPM: <b>$6.42</b></span>
            <span>Checkout Success: 99.2%</span>
          </div>
        </div>

        {/* KPI 4: Reliability metrics */}
        <div className={`${styles.kpiCard} ${activeIncidentCount > 0 ? styles.kpiCardWarning : styles.kpiCardSuccess}`}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiTitle}>System Reliability</span>
            <Icons.Reliability />
          </div>
          <div className={styles.kpiBody}>
            <span className={styles.kpiValue}>{activeIncidentCount}</span>
            <span className={styles.kpiTrend} style={{ color: activeIncidentCount > 0 ? 'var(--warning)' : 'var(--success)' }}>
              {activeIncidentCount > 0 ? 'Action Needed' : 'Nominal'}
            </span>
          </div>
          <div className={styles.kpiFooter}>
            <span>Incident MTTR: <b>{mttrValue}</b></span>
            <span>Uptime: <b>99.98%</b></span>
          </div>
        </div>

      </section>

      {/* DASHBOARD DETAILS - split layout */}
      <section className={styles.dashboardDetails}>
        
        {/* LEFT COLUMN: Performance Details & Charts */}
        <div className={styles.sectionCard}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20" style={{ color: 'var(--primary)' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
              </svg>
              GraphQL & Core Performance Metrics
            </span>
            <div className={styles.tabList}>
              <button 
                className={`${styles.tabButton} ${activeTab === 'latency' ? styles.tabButtonActive : ''}`}
                onClick={() => setActiveTab('latency')}
              >
                Avg Latency Trend
              </button>
              <button 
                className={`${styles.tabButton} ${activeTab === 'endpoints' ? styles.tabButtonActive : ''}`}
                onClick={() => setActiveTab('endpoints')}
              >
                Slowest Endpoints
              </button>
            </div>
          </div>

          {activeTab === 'latency' && (
            <div className={styles.chartContainer}>
              <div className={styles.graphArea}>
                
                {/* 7 Days of graph data */}
                {[
                  { day: 'Mon', val: 145 },
                  { day: 'Tue', val: 132 },
                  { day: 'Wed', val: 154 },
                  { day: 'Thu', val: 121 },
                  { day: 'Fri', val: 110 },
                  { day: 'Sat', val: 98 },
                  { day: 'Sun', val: 119 }
                ].map((item, index) => (
                  <div key={index} className={styles.graphBarWrapper}>
                    <div 
                      className={styles.graphBar} 
                      style={{ height: `${(item.val / 200) * 100}%` }}
                    >
                      <span className={styles.graphTooltip}>{item.val} ms</span>
                    </div>
                    <span className={styles.graphLabel}>{item.day}</span>
                  </div>
                ))}

              </div>
              <div className={styles.chartLegend}>
                <div className={styles.legendItem}>
                  <span className={styles.legendDot} style={{ backgroundColor: 'var(--primary)' }}></span>
                  <span>GraphQL API Route Latency (cached on Edge)</span>
                </div>
                <div className={styles.legendItem}>
                  <span className={styles.legendDot} style={{ backgroundColor: 'var(--success)' }}></span>
                  <span>Uptime Threshold Target (&lt; 200ms)</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'endpoints' && (
            <div className={styles.endpointList}>
              {endpointLatencies.map((endpoint, index) => (
                <div key={index} className={styles.endpointItem}>
                  <span className={styles.endpointName}>{endpoint.name}</span>
                  <div className={styles.endpointMeta}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      Cache Hit: <b>{endpoint.cacheHitRate}%</b>
                    </span>
                    <span className={styles.endpointMetric} style={{ color: endpoint.latencyMs > 150 ? 'var(--warning)' : 'var(--text-primary)' }}>
                      {endpoint.latencyMs}ms
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Incidents Log */}
        <div className={styles.sectionCard}>
          <span className={styles.sectionTitle}>
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20" style={{ color: activeIncidentCount > 0 ? 'var(--warning)' : 'var(--success)' }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Live Incidents & Surfaced Failures
          </span>

          <div className={styles.incidentList}>
            {incidents.map((incident) => (
              <div key={incident.id} className={styles.incidentItem}>
                <div className={styles.incidentHeader}>
                  <div className={styles.incidentTitleRow}>
                    <span className={`
                      ${styles.badge} 
                      ${incident.status === 'Active' ? styles.badgeDanger : incident.status === 'Monitoring' ? styles.badgeWarning : styles.badgeSuccess}
                    `}>
                      {incident.status}
                    </span>
                    <span className={styles.incidentTitle}>{incident.title}</span>
                  </div>
                  <span className={styles.incidentAge}>{incident.age}</span>
                </div>
                
                <p className={styles.incidentBody}>{incident.description}</p>
                
                <div className={styles.incidentFooter}>
                  <span className={styles.incidentMetaText}>System: {incident.affectedSystem}</span>
                  <div className={styles.incidentActions}>
                    {incident.status === 'Active' && (
                      <button 
                        className={styles.btn}
                        onClick={() => handleAcknowledge(incident.id)}
                      >
                        Acknowledge
                      </button>
                    )}
                    {incident.status !== 'Resolved' && (
                      <button 
                        className={styles.btn + ' ' + styles.btnSuccess}
                        onClick={() => handleResolve(incident.id)}
                      >
                        Resolve Issue
                      </button>
                    )}
                    {incident.status === 'Resolved' && (
                      <span className={styles.incidentMetaText} style={{ color: 'var(--success)' }}>✔ Resolved</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* DEPLOYMENT PIPELINE CONSOLE SECTION */}
      <section className={styles.sectionCard} style={{ minHeight: 'auto' }}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTitle}>
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width="20" height="20" style={{ color: 'var(--primary)' }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Deployment Build Console (CI/CD Pipeline Integration)
          </span>
          <div className={styles.pipelineDetails}>
            <div className={styles.pipelineStatusRow}>
              <span>Status: <b style={{ color: buildStatus === 'Building' ? 'var(--warning)' : 'var(--success)' }}>{buildStatus === 'Building' ? 'BUILDING' : 'READY'}</b></span>
            </div>
          </div>
        </div>

        {buildStatus === 'Building' && (
          <div className={styles.progressBarContainer}>
            <div className={styles.progressBar}></div>
          </div>
        )}

        <div className={styles.pipelineConsole}>
          {consoleLogs.map((log, index) => {
            let className = styles.consoleLine;
            if (log.includes('SUCCESS')) className += ` ${styles.consoleSuccess}`;
            else if (log.includes('START') || log.includes('BUILD') || log.includes('DEPLOY')) className += ` ${styles.consoleInfo}`;
            else if (log.includes('WARNING')) className += ` ${styles.consoleWarning}`;
            else if (log.includes('ERROR')) className += ` ${styles.consoleDanger}`;
            else className += ` ${styles.consoleMuted}`;

            return (
              <div key={index} className={className}>
                {log}
              </div>
            );
          })}
          <div ref={consoleEndRef} />
        </div>
      </section>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <div>Media Platform Group Engineering Portal</div>
        <div className={styles.footerLinks}>
          <a href="#" className={styles.footerLink}>GraphQL Schema Portal</a>
          <a href="#" className={styles.footerLink}>Apollo GraphOS</a>
          <a href="#" className={styles.footerLink}>Sentry Issues</a>
          <a href="#" className={styles.footerLink}>Vercel Logs</a>
        </div>
      </footer>

    </div>
  );
}
