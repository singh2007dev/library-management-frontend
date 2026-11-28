import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BookOpen, Repeat, Undo2 } from "lucide-react";
import { toast } from "react-toastify";
import Button from "../components/Button";
import Input from "../components/Input";
import SearchSelect from "../components/SearchSelect";
import { AuthContext } from "../context/AuthContext.js";
import { getBooks } from "../services/bookService";
import { getMembers } from "../services/memberService";
import { addIssuedbook, getIssuedbook, returnIssuedbook } from "../services/issuedbookService";

const EMPTY_FORM = { book_id: "", member_id: "", issue_date: "" };

function IssueBooks() {
  const { user } = useContext(AuthContext);
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [issuing, setIssuing] = useState(false);
  const [returningId, setReturningId] = useState(null);
  const requestIdRef = useRef(0);
  const currentPageRef = useRef(page);
  const limit = 10;

  useLayoutEffect(() => {
    currentPageRef.current = page;
  }, [page]);

  const loadIssuedBooks = useCallback(async () => {
    const requestPage = page;
    if (currentPageRef.current !== requestPage) return;
    const requestId = ++requestIdRef.current;
    const isCurrent = () => requestId === requestIdRef.current && currentPageRef.current === requestPage;

    setLoading(true);
    setListError("");
    try {
      const response = await getIssuedbook(requestPage, limit);
      if (!isCurrent()) return;
      setIssuedBooks(Array.isArray(response.data) ? response.data : []);
      setTotalPages(Number(response.totalPages) || 0);
    } catch (error) {
      if (isCurrent()) setListError(error.response?.data?.message || "Could not load issue records. Please try again.");
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadIssuedBooks(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadIssuedBooks]);

  const searchBooks = useCallback(async (title) => {
    const response = await getBooks(1, limit, title);
    return {
      ...response,
      data: (Array.isArray(response.data) ? response.data : [])
        .filter((book) => Number(book.available_copies) > 0),
    };
  }, []);

  const searchMembers = useCallback((name) => getMembers(1, limit, name), []);

  const handleChange = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleBookSelect = (book) => {
    setSelectedBook(book);
    setFormData((current) => ({ ...current, book_id: book ? String(book.id) : "" }));
  };

  const handleMemberSelect = (member) => {
    setSelectedMember(member);
    setFormData((current) => ({ ...current, member_id: member ? String(member.id) : "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (issuing) return;
    if (!selectedBook || !selectedMember) {
      toast.error("Select an available book and a member before issuing.");
      return;
    }
    setIssuing(true);
    try {
      await addIssuedbook(formData);
      toast.success("Book issued successfully!");
      setFormData(EMPTY_FORM);
      setSelectedBook(null);
      setSelectedMember(null);
      await loadIssuedBooks();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not issue this book.");
    } finally {
      setIssuing(false);
    }
  };

  const handleReturn = async (id) => {
    if (returningId !== null) return;
    setReturningId(id);
    try {
      await returnIssuedbook(id);
      toast.success("Book returned successfully!");
      await loadIssuedBooks();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not return this book.");
    } finally {
      setReturningId(null);
    }
  };

  return (
    <div className="page-stack">
      <header className="page-heading">
        <div><p className="page-eyebrow">Circulation</p><h1 className="page-title">Issue Books</h1><p className="page-description">Track loans and manage returns across your collection.</p></div>
      </header>

      {user?.role === "admin" && (
        <section className="surface-card form-panel" aria-labelledby="issue-form-heading">
          <div className="card-heading">
            <div><h2 className="card-title" id="issue-form-heading">Issue a book</h2><p className="card-description">Search for a book and member to record a loan.</p></div>
            <span className="card-heading-icon" aria-hidden="true"><Repeat size={16} /></span>
          </div>
          <form onSubmit={handleSubmit} className="form-grid form-grid--issue">
            <SearchSelect
              label="Book"
              placeholder="Search by book title…"
              selected={selectedBook}
              onSelect={handleBookSelect}
              loadOptions={searchBooks}
              getLabel={(book) => book.title}
              getDescription={(book) => `${book.author || "Unknown author"} · ${book.available_copies} available`}
              emptyMessage="No available books on this result page. Search by title to find another book."
            />
            <SearchSelect
              label="Member"
              placeholder="Search by member name…"
              selected={selectedMember}
              onSelect={handleMemberSelect}
              loadOptions={searchMembers}
              getLabel={(member) => member.name}
              getDescription={(member) => member.email || "Library member"}
              emptyMessage="No matching members found. Try another name."
            />
            <Input label="Issue date" type="date" name="issue_date" value={formData.issue_date} onChange={handleChange} required />
            <Button type="submit" disabled={issuing || !selectedBook || !selectedMember}>{issuing ? "Issuing…" : "Issue book"}</Button>
          </form>
        </section>
      )}

      <section className="surface-card table-card" aria-label="Issued books list">
        <div className="table-scroll" role="region" aria-label="Issued books table; scroll horizontally for more columns" tabIndex={0}>
          <table className="data-table">
            <thead><tr>
              <th scope="col">Book</th><th scope="col">Member</th><th scope="col" className="hidden md:table-cell">Issue date</th><th scope="col" className="hidden md:table-cell">Return date</th><th scope="col">Status</th>
              {user?.role === "admin" && <th scope="col">Actions</th>}
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={user?.role === "admin" ? 6 : 5}><div className="table-state" role="status"><span className="loading-spinner" />Loading issue records…</div></td></tr>
              ) : listError ? (
                <tr><td colSpan={user?.role === "admin" ? 6 : 5}><div className="table-state table-state--error" role="alert"><p>{listError}</p><Button className="button--secondary" onClick={() => void loadIssuedBooks()}>Retry</Button></div></td></tr>
              ) : issuedBooks.length === 0 ? (
                <tr><td colSpan={user?.role === "admin" ? 6 : 5}><div className="empty-state"><span className="empty-icon" aria-hidden="true"><BookOpen size={18} /></span><p className="empty-title">No issue records yet</p><p className="empty-description">Book loans will appear here when they are recorded.</p></div></td></tr>
              ) : issuedBooks.map((issuedBook) => (
                <tr key={issuedBook.id}>
                  <td>{issuedBook.title}</td><td>{issuedBook.name}</td>
                  <td className="hidden md:table-cell">{new Date(issuedBook.issue_date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td>
                  <td className="hidden md:table-cell">{issuedBook.return_date ? new Date(issuedBook.return_date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—"}</td>
                  <td><span className={`status-badge ${issuedBook.status === "issued" ? "status-badge--issued" : "status-badge--returned"}`}><span className="status-dot" aria-hidden="true" />{issuedBook.status}</span></td>
                  {user?.role === "admin" && <td>{issuedBook.status === "issued" && <button type="button" className="return-button" disabled={returningId !== null} onClick={() => void handleReturn(issuedBook.id)}><Undo2 size={15} />{returningId === issuedBook.id ? "Returning…" : "Return"}</button>}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-scroll-hint">Swipe horizontally to see all columns</p>
        <div className="pagination">
          <span className="pagination-label">{totalPages ? `Page ${page} of ${totalPages}` : "No pages"}</span>
          <div className="pagination-controls">
            <button type="button" className="pagination-button" disabled={loading || page === 1} onClick={() => setPage((current) => current - 1)}>← Previous</button>
            <span className="pagination-current" aria-current="page">{totalPages ? page : 0}</span>
            <button type="button" className="pagination-button" disabled={loading || totalPages === 0 || page >= totalPages} onClick={() => setPage((current) => current + 1)}>Next →</button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default IssueBooks;
