import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight, ArrowUpRight, BookOpen, BookPlus, CircleCheck,
  LibraryBig, Repeat2, Sparkles, UsersRound, UserRoundPlus,
} from "lucide-react";
import { Link } from "react-router-dom";
import Card from "../components/Card";
import { AuthContext } from "../context/AuthContext.js";
import { getBooks } from "../services/bookService";
import { getMembers } from "../services/memberService";
import { getIssuedbook } from "../services/issuedbookService";

const formatDate = (date) => {
  if (!date) return "Date unavailable";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";
  return parsedDate.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const emptyErrors = { books: "", members: "", loans: "" };
const emptyActivity = [];

function Dashboard() {
  const { user } = useContext(AuthContext);
  const [booksData, setBooksData] = useState(null);
  const [membersData, setMembersData] = useState(null);
  const [issuedData, setIssuedData] = useState(null);
  const [errors, setErrors] = useState(emptyErrors);
  const [loading, setLoading] = useState({ books: true, members: true, loans: true });
  const [refreshing, setRefreshing] = useState(false);
  const fetchInProgress = useRef(false);

  const loadDashboardSection = useCallback(async (key) => {
    const loaders = { books: getBooks, members: getMembers, loans: () => getIssuedbook(1, 10) };
    setLoading((current) => ({ ...current, [key]: true }));
    setErrors((current) => ({ ...current, [key]: "" }));
    try {
      const data = await loaders[key]();
      if (key === "books") setBooksData(data);
      if (key === "members") setMembersData(data);
      if (key === "loans") setIssuedData(data);
    } catch (error) {
      setErrors((current) => ({
        ...current,
        [key]: error.response?.data?.message || `Could not load ${key === "loans" ? "circulation activity" : key}.`,
      }));
    } finally {
      setLoading((current) => ({ ...current, [key]: false }));
    }
  }, []);

  const fetchDashboardData = useCallback(async (sections = ["books", "members", "loans"]) => {
    if (fetchInProgress.current) return;
    fetchInProgress.current = true;
    setRefreshing(true);
    await Promise.all(sections.map((key) => loadDashboardSection(key)));
    fetchInProgress.current = false;
    setRefreshing(false);
  }, [loadDashboardSection]);

  useEffect(() => {
    void fetchDashboardData();
  }, [fetchDashboardData]);

  const totalAvailableCopies = booksData?.totalAvailableCopies ?? booksData?.data?.reduce(
    (total, book) => total + Number(book.available_copies || 0), 0
  );
  const totalBooks = booksData?.totalBooks;
  const totalMembers = membersData?.totalMembers;
  const totalIssuedBooks = issuedData?.totalIssuedBooks;
  const totalActiveIssuedBooks = issuedData?.totalActiveIssuedBooks;
  const activityItems = Array.isArray(issuedData?.data) ? issuedData.data : emptyActivity;
  const failedSections = Object.keys(errors).filter((key) => errors[key]);
  const failedMetricSections = failedSections.filter((key) => key !== "loans");
  const retryFailedMetrics = () => void fetchDashboardData(failedMetricSections);
  const retryLoans = () => void fetchDashboardData(["loans"]);

  const stats = [
    { title: "Total Books", value: totalBooks, error: errors.books, loading: loading.books, icon: <BookOpen size={20} strokeWidth={1.8} />, tone: "books" },
    { title: "Members", value: totalMembers, error: errors.members, loading: loading.members, icon: <UsersRound size={20} strokeWidth={1.8} />, tone: "members" },
    {
      title: totalActiveIssuedBooks == null ? "Borrowing Records" : "Currently Issued Books",
      value: totalActiveIssuedBooks ?? totalIssuedBooks,
      error: errors.loans,
      loading: loading.loans,
      icon: <Repeat2 size={20} strokeWidth={1.8} />,
      tone: "issued",
    },
    { title: "Available Copies", value: totalAvailableCopies, error: errors.books, loading: loading.books, icon: <LibraryBig size={20} strokeWidth={1.8} />, tone: "copies" },
  ];

  const recentActivity = useMemo(() => [...activityItems].sort((first, second) => {
    const firstDate = new Date(first.return_date || first.issue_date).getTime() || 0;
    const secondDate = new Date(second.return_date || second.issue_date).getTime() || 0;
    return secondDate - firstDate;
  }).slice(0, 5), [activityItems]);

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <p className="dashboard-hero-kicker">Your library at a glance</p>
          <h1 className="dashboard-hero-title">Welcome back{user?.name ? `, ${user.name}` : ""}</h1>
          <p className="dashboard-hero-description">Keep your collection organized and stay up to date with the latest circulation activity.</p>
          <Link className="dashboard-hero-link" to="/books">Browse the collection <ArrowUpRight size={15} /></Link>
        </div>

        <section className="dashboard-quick-actions" aria-labelledby="quick-actions-heading">
          <div className="dashboard-quick-heading">
            <div><p className="dashboard-quick-eyebrow">Get started</p><h2 id="quick-actions-heading">Quick actions</h2></div>
            <Sparkles size={17} aria-hidden="true" />
          </div>
          <div className="dashboard-quick-grid">
            {user?.role === "admin" && <>
              <Link className="quick-action" to="/books"><span className="quick-action-icon"><BookPlus size={17} /></span><span>Add a book</span><ArrowUpRight className="quick-action-arrow" size={14} /></Link>
              <Link className="quick-action" to="/members"><span className="quick-action-icon"><UserRoundPlus size={17} /></span><span>Add a member</span><ArrowUpRight className="quick-action-arrow" size={14} /></Link>
            </>}
            <Link className="quick-action" to="/issue-books"><span className="quick-action-icon"><ArrowLeftRight size={17} /></span><span>{user?.role === "admin" ? "Issue a book" : "View issued books"}</span><ArrowUpRight className="quick-action-arrow" size={14} /></Link>
            <Link className="quick-action" to="/books"><span className="quick-action-icon"><BookOpen size={17} /></span><span>View books</span><ArrowUpRight className="quick-action-arrow" size={14} /></Link>
          </div>
        </section>
        <div className="dashboard-hero-decoration" aria-hidden="true"><LibraryBig size={160} strokeWidth={0.8} /></div>
      </section>

      <section className="dashboard-stats" aria-label="Library statistics">
        <div className="dashboard-section-heading"><div><p className="dashboard-section-kicker">At a glance</p><h2>Library overview</h2></div></div>
        <div className="stats-grid">
          {stats.map((item) => (
            <Card key={item.title} className={`stat-card stat-card--${item.tone}`}>
              <div className="stat-topline"><p className="stat-label">{item.title}</p><span className="stat-icon" aria-hidden="true">{item.icon}</span></div>
              <p className={`stat-value${item.value == null ? " stat-value--unavailable" : ""}`} aria-live="polite">
                {item.value != null ? Number(item.value).toLocaleString() : item.loading ? "Loading…" : "Unavailable"}
              </p>
              {item.error && item.value == null && <p className="stat-error">Data could not be loaded</p>}
            </Card>
          ))}
        </div>
        {failedMetricSections.length > 0 && (
          <div className="dashboard-retry-row" role="alert">
            <span>Some library totals are unavailable.</span>
            <button type="button" className="text-action" disabled={refreshing} onClick={retryFailedMetrics}>{refreshing ? "Retrying…" : "Retry failed totals"}</button>
          </div>
        )}
      </section>

      <section className="surface-card activity-panel" aria-labelledby="activity-heading">
        <div className="activity-header">
          <div><p className="dashboard-section-kicker">Circulation</p><h2 id="activity-heading">Recent activity</h2><p className="activity-description">Latest issue and return records.</p></div>
          <Link to="/issue-books" className="activity-view-link">View all <ArrowUpRight size={14} /></Link>
        </div>
        {loading.loans ? (
          <div className="activity-state" role="status"><span className="loading-spinner" />Loading circulation activity…</div>
        ) : errors.loans && !issuedData ? (
          <div className="activity-state activity-state--error" role="alert"><p>{errors.loans}</p><button type="button" className="text-action" disabled={refreshing} onClick={retryLoans}>{refreshing ? "Retrying…" : "Retry"}</button></div>
        ) : recentActivity.length === 0 ? (
          <div className="activity-empty"><span className="activity-empty-icon" aria-hidden="true"><BookOpen size={19} /></span><div><h3>No circulation activity yet</h3><p>When a book is issued or returned, its record will appear here.</p></div></div>
        ) : (
          <>
            {errors.loans && <div className="inline-refresh-error" role="status"><span>Could not refresh activity. Showing the last successfully loaded records.</span><button type="button" className="text-action" disabled={refreshing} onClick={retryLoans}>{refreshing ? "Retrying…" : "Retry"}</button></div>}
            <ul className="activity-list">
              {recentActivity.map((item) => {
                const returned = item.status === "returned";
                const date = item.return_date || item.issue_date;
                return (
                  <li className="activity-row" key={item.id}>
                    <span className={`activity-status-icon${returned ? " is-returned" : " is-issued"}`} aria-hidden="true">{returned ? <CircleCheck size={17} /> : <ArrowLeftRight size={17} />}</span>
                    <div className="activity-main"><p className="activity-book-title">{item.title}</p><p className="activity-member">{returned ? "Returned by" : "Issued to"} {item.name}</p></div>
                    <span className={`activity-status-badge${returned ? " is-returned" : " is-issued"}`}>{returned ? "Returned" : "Issued"}</span>
                    <time className="activity-date" dateTime={date || undefined}>{formatDate(date)}</time>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
