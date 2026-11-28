import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pencil, Search, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import Button from "../components/Button";
import ConfirmDialog from "../components/ConfirmDialog";
import Input from "../components/Input";
import { AuthContext } from "../context/AuthContext.js";
import { createBook, deleteBook, editBook, getBooks } from "../services/bookService";

const EMPTY_FORM = { title: "", author: "", category: "", available_copies: "" };

function Books() {
  const { user } = useContext(AuthContext);
  const [books, setBooks] = useState([]);
  const [editingBook, setEditingBook] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const requestIdRef = useRef(0);
  const currentQueryRef = useRef({ page, search });
  const deleteTriggerRef = useRef(null);
  const limit = 10;

  useLayoutEffect(() => {
    currentQueryRef.current = { page, search };
  }, [page, search]);

  const loadBooks = useCallback(async () => {
    const requestPage = page;
    const requestSearch = search;
    if (currentQueryRef.current.page !== requestPage || currentQueryRef.current.search !== requestSearch) return;

    const requestId = ++requestIdRef.current;
    const isCurrent = () => requestId === requestIdRef.current &&
      currentQueryRef.current.page === requestPage && currentQueryRef.current.search === requestSearch;

    setLoading(true);
    setListError("");
    try {
      const response = await getBooks(requestPage, limit, requestSearch);
      if (!isCurrent()) return;
      setBooks(Array.isArray(response.data) ? response.data : []);
      setTotalPages(Number(response.totalPages) || 0);
    } catch (error) {
      if (isCurrent()) setListError(error.response?.data?.message || "Could not load books. Please try again.");
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadBooks(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadBooks]);

  const handleChange = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      if (editingBook) {
        await editBook(editingBook.id, formData);
        toast.success("Book updated successfully!");
      } else {
        await createBook(formData);
        toast.success("Book added successfully!");
      }
      setEditingBook(null);
      setFormData(EMPTY_FORM);
      await loadBooks();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save the book.");
    } finally {
      setSaving(false);
    }
  };

  const beginDelete = (book, event) => {
    deleteTriggerRef.current = event.currentTarget;
    setDeleteTarget(book);
  };

  const closeDelete = useCallback(() => {
    if (!deleting) setDeleteTarget(null);
  }, [deleting]);

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteBook(deleteTarget.id);
      toast.success("Book deleted successfully!");
      setDeleteTarget(null);
      await loadBooks();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete the book.");
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title || "",
      author: book.author || "",
      category: book.category || "",
      available_copies: book.available_copies ?? "",
    });
  };

  const clearSearch = () => {
    setSearch("");
    setPage(1);
  };

  return (
    <div className="page-stack">
      <header className="page-heading">
        <div>
          <p className="page-eyebrow">Collection</p>
          <h1 className="page-title">Books</h1>
          <p className="page-description">Manage and find books in your library collection.</p>
        </div>
      </header>

      <div className="search-toolbar">
        <div className="search-field">
          <span className="search-icon" aria-hidden="true"><Search size={17} /></span>
          <Input
            type="search"
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
            placeholder="Search by book title..."
            aria-label="Search books by title"
          />
        </div>
        <span className="muted-caption" aria-live="polite">
          {totalPages > 0 ? `Page ${page} of ${totalPages}` : "No pages"}
        </span>
      </div>

      {user?.role === "admin" && (
        <section className="surface-card form-panel" aria-labelledby="book-form-heading">
          <div className="card-heading">
            <div>
              <h2 className="card-title" id="book-form-heading">{editingBook ? "Update book details" : "Add a book"}</h2>
              <p className="card-description">Keep your collection information up to date.</p>
            </div>
            <span className="card-heading-icon" aria-hidden="true"><Pencil size={16} /></span>
          </div>
          <form onSubmit={handleSubmit} className="form-grid form-grid--books">
            <Input label="Title" name="title" placeholder="Enter book title" value={formData.title} onChange={handleChange} required minLength={3} maxLength={100} />
            <Input label="Author" name="author" placeholder="Enter author name" value={formData.author} onChange={handleChange} required maxLength={50} />
            <Input label="Category" name="category" placeholder="Enter category" value={formData.category} onChange={handleChange} required maxLength={50} />
            <Input label="Available copies" type="number" name="available_copies" placeholder="0" value={formData.available_copies} onChange={handleChange} required min={0} step={1} />
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : editingBook ? "Update book" : "Add book"}</Button>
          </form>
        </section>
      )}

      <section className="surface-card table-card" aria-label="Books list">
        <div className="table-scroll" role="region" aria-label="Books table; scroll horizontally for more columns" tabIndex={0}>
          <table className="data-table">
            <thead><tr>
              <th scope="col">Title</th><th scope="col" className="hidden md:table-cell">Author</th><th scope="col">Category</th><th scope="col">Copies</th>
              {user?.role === "admin" && <th scope="col">Actions</th>}
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={user?.role === "admin" ? 5 : 4}><div className="table-state" role="status"><span className="loading-spinner" />Loading books…</div></td></tr>
              ) : listError ? (
                <tr><td colSpan={user?.role === "admin" ? 5 : 4}><div className="table-state table-state--error" role="alert"><p>{listError}</p><Button className="button--secondary" onClick={() => void loadBooks()}>Retry</Button></div></td></tr>
              ) : books.length === 0 ? (
                <tr><td colSpan={user?.role === "admin" ? 5 : 4}>
                  <div className="empty-state">
                    <span className="empty-icon" aria-hidden="true"><Search size={18} /></span>
                    <p className="empty-title">{search.trim() ? "No books match this search" : "No books in the collection yet"}</p>
                    <p className="empty-description">{search.trim() ? "Try a different title or clear your search." : "Books added to your library will appear here."}</p>
                    {search.trim() && <Button className="button--secondary empty-action" onClick={clearSearch}>Clear search</Button>}
                  </div>
                </td></tr>
              ) : books.map((book) => (
                <tr key={book.id}>
                  <td>{book.title}</td>
                  <td className="hidden md:table-cell">{book.author}</td>
                  <td><span className="category-badge">{book.category}</span></td>
                  <td>{book.available_copies}</td>
                  {user?.role === "admin" && <td><div className="table-actions">
                    <button type="button" className="icon-button" aria-label={`Edit ${book.title}`} onClick={() => handleEdit(book)}><Pencil size={15} /></button>
                    <button type="button" className="icon-button icon-button--danger" aria-label={`Delete ${book.title}`} onClick={(event) => beginDelete(book, event)}><Trash2 size={15} /></button>
                  </div></td>}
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

      {deleteTarget && (
        <ConfirmDialog
          title="Delete this book?"
          message={`“${deleteTarget.title}” will be removed from the collection. This action cannot be undone.`}
          busy={deleting}
          onCancel={closeDelete}
          onConfirm={confirmDelete}
          returnFocusRef={deleteTriggerRef}
        />
      )}
    </div>
  );
}

export default Books;
