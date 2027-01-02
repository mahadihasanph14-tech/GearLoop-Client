"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { DashboardShell } from "@/components/dashboard-shell";

type UserStats = {
  rentals: number;
  equipment: number;
  favorites: number;
};

type AdminStats = {
  users: number;
  equipment: number;
  bookings: number;
  pending: number;
  completed: number;
  revenue: number;
};

type StatusItem = {
  status: string;
  count: number;
};

type RecentBooking = {
  _id: string;
  equipmentName?: string;
  customerId?: string;
  bookingStatus: string;
  paymentStatus?: string;
  totalAmount?: number;
  currency?: string;
  createdAt?: string;
};

type RecentEquipment = {
  _id: string;
  name: string;
  category?: string;
  status: string;
  ownerId?: string;
  createdAt?: string;
};

type RecentUser = {
  _id: string;
  name: string;
  email: string;
  role: string;
  image?: string;
  createdAt?: string;
};

type AdminOverview = {
  bookingStatuses: StatusItem[];
  equipmentStatuses: StatusItem[];
  recentBookings: RecentBooking[];
  recentEquipment: RecentEquipment[];
  recentUsers: RecentUser[];
};

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatMoney(value?: number, currency?: string) {
  const amount = value ?? 0;
  const code = (currency || "usd").toUpperCase();

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: code,
    maximumFractionDigits: 2,
  }).format(amount);
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase().replace(/\s+/g, "-");

  return (
    <span className={`admin-status-badge ${normalized}`}>
      {status}
    </span>
  );
}

export default function Dashboard() {
  const { data: session, isPending } = authClient.useSession();

  const role = session
    ? (session.user as { role?: string }).role
    : undefined;

  const isAdmin = role === "Admin";

  const [stats, setStats] = useState<UserStats | null>(null);
  const [adminStats, setAdminStats] = useState<AdminStats | null>(null);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [overviewError, setOverviewError] = useState(false);

  useEffect(() => {
    if (!session) return;

    async function loadStats() {
      setLoadingStats(true);

      try {
        if (isAdmin) {
          const [analytics, details] = await Promise.all([
            api<AdminStats>("/api/dashboard/admin/analytics"),
            api<AdminOverview>("/api/dashboard/admin/overview"),
          ]);

          setAdminStats(analytics);
          setOverview(details);
          setOverviewError(false);
        } else {
          const data = await api<UserStats>("/api/dashboard/summary");
          setStats(data);
        }
      } catch (error) {
        console.error("Dashboard stats error:", error);

        if (isAdmin) {
          setOverviewError(true);
        }
      } finally {
        setLoadingStats(false);
      }
    }

    loadStats();
  }, [session, isAdmin]);

  if (isPending) {
    return <div className="container empty">Loading dashboard...</div>;
  }

  if (!session) {
    return (
      <div className="container empty">
        Please <Link href="/login">login</Link> to open your dashboard.
      </div>
    );
  }

  // =========================
  // ADMIN DASHBOARD
  // =========================

  if (isAdmin) {
    const cards = [
      {
        title: "Total Users",
        value: adminStats?.users,
        description: "Registered platform users",
        icon: "♙",
        color: "navy",
      },
      {
        title: "Total Equipment",
        value: adminStats?.equipment,
        description: "Equipment listed",
        icon: "▤",
        color: "orange",
      },
      {
        title: "Pending Approvals",
        value: adminStats?.pending,
        description: "Awaiting moderation",
        icon: "◷",
        color: "pink",
      },
      {
        title: "Total Bookings",
        value: adminStats?.bookings,
        description: "Platform bookings",
        icon: "▣",
        color: "green",
      },
      {
        title: "Completed Rentals",
        value: adminStats?.completed,
        description: "Successfully completed",
        icon: "✓",
        color: "green",
      },
      {
        title: "Total Revenue",
        value:
          adminStats !== null
            ? formatMoney(adminStats.revenue, "USD")
            : undefined,
        description: "Total paid payments",
        icon: "$",
        color: "orange",
      },
    ];

    const actions = [
      {
        href: "/dashboard/admin",
        icon: "♙",
        title: "User Management",
        description: "Manage users and account roles.",
      },
      {
        href: "/dashboard/all-equipment",
        icon: "▤",
        title: "Equipment Approval",
        description: "Review and moderate equipment listings.",
      },
      {
        href: "/dashboard/all-rentals",
        icon: "▣",
        title: "All Rentals",
        description: "Manage platform bookings and rentals.",
      },
      {
        href: "/dashboard/analytics",
        icon: "▥",
        title: "Platform Analytics",
        description: "View detailed platform performance.",
      },
    ];

    const bookingStatuses = [
      "Pending Payment",
      "Confirmed",
      "Approved",
      "Rejected",
      "Completed",
    ];

    const equipmentStatuses = [
      "Pending",
      "Approved",
      "Rejected",
    ];

    return (
      <DashboardShell
        title="Admin Overview"
        description="Monitor and manage your GearLoop platform."
        userName={session.user.name}
      >
        <div className="dashboard-welcome-card">
          <div>
            <span>ADMIN CONTROL CENTER</span>

            <h2>Welcome back, {session.user.name}!</h2>

            <p>
              Monitor platform activity, manage users and keep
              GearLoop running smoothly.
            </p>

            <Link href="/dashboard/analytics" className="button">
              View Analytics →
            </Link>
          </div>

          <div className="dashboard-welcome-art">G</div>
        </div>

        {/* PLATFORM STATISTICS */}

        <div className="dashboard-section-heading">
          <div>
            <h2>Platform Statistics</h2>
            <p className="muted">
              An overview of your marketplace performance.
            </p>
          </div>
        </div>

        <div className="dashboard-stats-grid">
          {cards.map((card) => (
            <div className="dashboard-stat-card" key={card.title}>
              <div className="dashboard-stat-top">
                <span>{card.title}</span>

                <span className={`dashboard-stat-icon ${card.color}`}>
                  {card.icon}
                </span>
              </div>

              <strong>
                {loadingStats && adminStats === null
                  ? "..."
                  : card.value ?? "—"}
              </strong>

              <small>{card.description}</small>
            </div>
          ))}
        </div>

        {/* BOOKING STATUS */}

        <div className="dashboard-section-heading">
          <div>
            <h2>Booking Status Overview</h2>
            <p className="muted">
              Track all rental booking statuses.
            </p>
          </div>
        </div>

        <div className="dashboard-stats-grid">
          {bookingStatuses.map((status) => {
            const item = overview?.bookingStatuses.find(
              (entry) => entry.status === status
            );

            return (
              <div className="dashboard-stat-card" key={status}>
                <div className="dashboard-stat-top">
                  <span>{status}</span>
                  <StatusBadge status={status} />
                </div>

                <strong>{item?.count ?? (loadingStats ? "..." : 0)}</strong>

                <small>Bookings</small>
              </div>
            );
          })}
        </div>

        {/* EQUIPMENT STATUS */}

        <div className="dashboard-section-heading">
          <div>
            <h2>Equipment Status Overview</h2>
            <p className="muted">
              Monitor equipment listings and moderation.
            </p>
          </div>
        </div>

        <div className="dashboard-stats-grid">
          {equipmentStatuses.map((status) => {
            const item = overview?.equipmentStatuses.find(
              (entry) => entry.status === status
            );

            return (
              <div className="dashboard-stat-card" key={status}>
                <div className="dashboard-stat-top">
                  <span>{status}</span>
                  <StatusBadge status={status} />
                </div>

                <strong>{item?.count ?? (loadingStats ? "..." : 0)}</strong>

                <small>Equipment listings</small>
              </div>
            );
          })}
        </div>

        {overviewError && (
          <div className="dashboard-section-heading">
            <p className="muted">
              Some overview details could not be loaded. Please refresh the page.
            </p>
          </div>
        )}

        {/* RECENT BOOKINGS */}

        <div className="dashboard-section-heading">
          <div>
            <h2>Recent Bookings</h2>
            <p className="muted">
              Latest 5 rental bookings on GearLoop.
            </p>
          </div>

          <Link href="/dashboard/all-rentals" className="button">
            View All →
          </Link>
        </div>

        <div className="admin-recent-list">
          {overview?.recentBookings.length ? (
            overview.recentBookings.map((booking) => (
              <div className="admin-recent-item" key={booking._id}>
                <div className="admin-recent-icon">▣</div>

                <div className="admin-recent-content">
                  <strong>
                    {booking.equipmentName || "Equipment Booking"}
                  </strong>

                  <small>
                    {formatDate(booking.createdAt)}
                    {" · "}
                    {formatMoney(
                      booking.totalAmount,
                      booking.currency
                    )}
                  </small>
                </div>

                <StatusBadge status={booking.bookingStatus} />
              </div>
            ))
          ) : (
            <p className="muted admin-empty">
              {loadingStats ? "Loading bookings..." : "No bookings found."}
            </p>
          )}
        </div>

        {/* RECENT EQUIPMENT */}

        <div className="dashboard-section-heading">
          <div>
            <h2>Recent Equipment</h2>
            <p className="muted">
              Latest 5 equipment listings.
            </p>
          </div>

          <Link href="/dashboard/all-equipment" className="button">
            View All →
          </Link>
        </div>

        <div className="admin-recent-list">
          {overview?.recentEquipment.length ? (
            overview.recentEquipment.map((item) => (
              <div className="admin-recent-item" key={item._id}>
                <div className="admin-recent-icon">▤</div>

                <div className="admin-recent-content">
                  <strong>{item.name}</strong>

                  <small>
                    {item.category || "Uncategorized"}
                    {" · "}
                    {formatDate(item.createdAt)}
                  </small>
                </div>

                <StatusBadge status={item.status} />
              </div>
            ))
          ) : (
            <p className="muted admin-empty">
              {loadingStats
                ? "Loading equipment..."
                : "No equipment found."}
            </p>
          )}
        </div>

        {/* RECENT USERS */}

        <div className="dashboard-section-heading">
          <div>
            <h2>Recent Users</h2>
            <p className="muted">
              Latest 5 registered platform users.
            </p>
          </div>

          <Link href="/dashboard/admin" className="button">
            Manage Users →
          </Link>
        </div>

        <div className="admin-recent-list">
          {overview?.recentUsers.length ? (
            overview.recentUsers.map((user) => (
              <div className="admin-recent-item" key={user._id}>
                <div className="admin-user-avatar">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt={user.name} />
                  ) : (
                    user.name?.charAt(0).toUpperCase() || "U"
                  )}
                </div>

                <div className="admin-recent-content">
                  <strong>{user.name}</strong>

                  <small>
                    {user.email}
                    {" · "}
                    {formatDate(user.createdAt)}
                  </small>
                </div>

                <StatusBadge status={user.role} />
              </div>
            ))
          ) : (
            <p className="muted admin-empty">
              {loadingStats ? "Loading users..." : "No users found."}
            </p>
          )}
        </div>

        {/* MANAGEMENT CENTER */}

        <div className="dashboard-section-heading">
          <div>
            <h2>Management Center</h2>
            <p className="muted">
              Quickly access your administration tools.
            </p>
          </div>
        </div>

        <div className="dashboard-quick-grid">
          {actions.map((action) => (
            <Link
              href={action.href}
              className="dashboard-action-card"
              key={action.href}
            >
              <span className="dashboard-action-icon">
                {action.icon}
              </span>

              <div>
                <strong>{action.title}</strong>
                <p>{action.description}</p>
              </div>

              <span className="dashboard-action-arrow">→</span>
            </Link>
          ))}
        </div>
      </DashboardShell>
    );
  }

  // =========================
  // EXISTING CUSTOMER / OWNER DASHBOARD
  // =========================

  return (
    <DashboardShell
      title="Overview"
      description="Manage your rentals, equipment listings and account."
      userName={session.user.name}
    >
      <div className="dashboard-welcome-card">
        <div>
          <span>WELCOME BACK 👋</span>

          <h2>Hello, {session.user.name}!</h2>

          <p>
            Everything you need to manage your GearLoop activities
            is right here.
          </p>

          <Link href="/equipment" className="button">
            Explore Equipment →
          </Link>
        </div>

        <div className="dashboard-welcome-art">G</div>
      </div>

      <div className="dashboard-section-heading">
        <div>
          <h2>Overview Statistics</h2>
          <p className="muted">
            A quick look at your account activity.
          </p>
        </div>
      </div>

      <div className="dashboard-stats-grid">
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-top">
            <span>My Rentals</span>
            <span className="dashboard-stat-icon orange">▣</span>
          </div>

          <strong>{stats?.rentals ?? "—"}</strong>
          <small>Equipment bookings</small>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-top">
            <span>My Listings</span>
            <span className="dashboard-stat-icon navy">▤</span>
          </div>

          <strong>{stats?.equipment ?? "—"}</strong>
          <small>Your listed equipment</small>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-top">
            <span>Favorites</span>
            <span className="dashboard-stat-icon pink">♡</span>
          </div>

          <strong>{stats?.favorites ?? "—"}</strong>
          <small>Saved equipment</small>
        </div>
      </div>

      <div className="dashboard-section-heading">
        <div>
          <h2>Quick Actions</h2>
          <p className="muted">Get things done faster.</p>
        </div>
      </div>

      <div className="dashboard-quick-grid">
        <Link href="/equipment" className="dashboard-action-card">
          <span className="dashboard-action-icon">⌕</span>

          <div>
            <strong>Find Equipment</strong>
            <p>Explore available rental equipment.</p>
          </div>

          <span className="dashboard-action-arrow">→</span>
        </Link>

        <Link
          href="/dashboard/add-equipment"
          className="dashboard-action-card"
        >
          <span className="dashboard-action-icon navy">＋</span>

          <div>
            <strong>List Equipment</strong>
            <p>Add your equipment to GearLoop.</p>
          </div>

          <span className="dashboard-action-arrow">→</span>
        </Link>

        <Link
          href="/dashboard/my-rentals"
          className="dashboard-action-card"
        >
          <span className="dashboard-action-icon green">▣</span>

          <div>
            <strong>My Rentals</strong>
            <p>Check your bookings and payments.</p>
          </div>

          <span className="dashboard-action-arrow">→</span>
        </Link>
      </div>
    </DashboardShell>
  );
}