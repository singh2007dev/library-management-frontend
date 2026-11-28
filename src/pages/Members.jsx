import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pencil, Search, Trash2, Users } from "lucide-react";
import { toast } from "react-toastify";
import Button from "../components/Button";
import ConfirmDialog from "../components/ConfirmDialog";
import Input from "../components/Input";
import { AuthContext } from "../context/AuthContext.js";
import { addMember, deleteMember, editMember, getMembers } from "../services/memberService";

const EMPTY_FORM = { name: "", email: "", phone: "" };

function Members() {
  const { user } = useContext(AuthContext);
  const [members, setMembers] = useState([]);
  const [editingMember, setEditingMember] = useState(null);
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

  const loadMembers = useCallback(async () => {
    const requestPage = page;
    const requestSearch = search;
    if (currentQueryRef.current.page !== requestPage || currentQueryRef.current.search !== requestSearch) return;

    const requestId = ++requestIdRef.current;
    const isCurrent = () => requestId === requestIdRef.current &&
      currentQueryRef.current.page === requestPage && currentQueryRef.current.search === requestSearch;

    setLoading(true);
    setListError("");
    try {
      const response = await getMembers(requestPage, limit, requestSearch);
      if (!isCurrent()) return;
      setMembers(Array.isArray(response.data) ? response.data : []);
      setTotalPages(Number(response.totalPages) || 0);
    } catch (error) {
      if (isCurrent()) setListError(error.response?.data?.message || "Could not load members. Please try again.");
    } finally {
      if (isCurrent()) setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadMembers(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadMembers]);

  const handleChange = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const resetForm = () => {
    setEditingMember(null);
    setFormData(EMPTY_FORM);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      if (editingMember) {
        await editMember(editingMember.id, formData);
        toast.success("Member updated successfully!");
      } else {
        await addMember(formData);
        toast.success("Member added successfully!");
      }
      resetForm();
      await loadMembers();
    } catch (error) {
      toast.error(error.response?.data?.message || (editingMember ? "Could not update the member." : "Could not add the member."));
    } finally {
      setSaving(false);
    }
  };

  const beginDelete = (member, event) => {
    deleteTriggerRef.current = event.currentTarget;
    setDeleteTarget(member);
  };

  const closeDelete = useCallback(() => {
    if (!deleting) setDeleteTarget(null);
  }, [deleting]);

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteMember(deleteTarget.id);
      toast.success("Member deleted successfully!");
      setDeleteTarget(null);
      await loadMembers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not delete the member.");
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = (member) => {
    setEditingMember(member);
    setFormData({ name: member.name || "", email: member.email || "", phone: member.phone || "" });
  };

  const clearSearch = () => {
    setSearch("");
    setPage(1);
  };

  return (
    <div className="page-stack">
      <header className="page-heading">
        <div><p className="page-eyebrow">People</p><h1 className="page-title">Members</h1><p className="page-description">Manage the people who use your library.</p></div>
      </header>

      <div className="search-toolbar">
        <div className="search-field">
          <span className="search-icon" aria-hidden="true"><Search size={17} /></span>
          <Input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search members by name..." aria-label="Search members by name" />
        </div>
        <span className="muted-caption" aria-live="polite">{totalPages > 0 ? `Page ${page} of ${totalPages}` : "No pages"}</span>
      </div>

      {user?.role === "admin" && (
        <section className="surface-card form-panel" aria-labelledby="member-form-heading">
          <div className="card-heading">
            <div><h2 className="card-title" id="member-form-heading">{editingMember ? "Update member details" : "Add a member"}</h2><p className="card-description">Keep member contact information up to date.</p></div>
            <span className="card-heading-icon" aria-hidden="true"><Users size={16} /></span>
          </div>
          <form onSubmit={handleSubmit} className="form-grid">
            <Input label="Name" name="name" placeholder="Enter member name" value={formData.name} onChange={handleChange} required minLength={3} maxLength={50} pattern="[A-Za-z ]+" title="Use letters and spaces only." />
            <Input label="Email" type="email" name="email" placeholder="Enter member email" value={formData.email} onChange={handleChange} required maxLength={254} />
            <Input label="Phone" type="tel" name="phone" placeholder="10-digit Indian mobile number" value={formData.phone} onChange={handleChange} required maxLength={10} pattern="[6-9][0-9]{9}" inputMode="numeric" title="Enter a valid 10-digit Indian mobile number." />
            <div className="form-actions">
              <Button type="submit" disabled={saving}>{saving ? "Saving…" : editingMember ? "Update member" : "Add member"}</Button>
              {editingMember && <Button type="button" className="button--secondary" onClick={resetForm} disabled={saving}>Cancel edit</Button>}
            </div>
          </form>
        </section>
      )}

      <section className="surface-card table-card" aria-label="Members list">
        <div className="table-scroll" role="region" aria-label="Members table; scroll horizontally for more columns" tabIndex={0}>
          <table className="data-table">
            <thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col" className="hidden md:table-cell">Phone</th>{user?.role === "admin" && <th scope="col">Actions</th>}</tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={user?.role === "admin" ? 4 : 3}><div className="table-state" role="status"><span className="loading-spinner" />Loading members…</div></td></tr>
              ) : listError ? (
                <tr><td colSpan={user?.role === "admin" ? 4 : 3}><div className="table-state table-state--error" role="alert"><p>{listError}</p><Button className="button--secondary" onClick={() => void loadMembers()}>Retry</Button></div></td></tr>
              ) : members.length === 0 ? (
                <tr><td colSpan={user?.role === "admin" ? 4 : 3}>
                  <div className="empty-state"><span className="empty-icon" aria-hidden="true"><Users size={18} /></span>
                    <p className="empty-title">{search.trim() ? "No members match this search" : "No members registered yet"}</p>
                    <p className="empty-description">{search.trim() ? "Try a different name or clear your search." : "Members added to your library will appear here."}</p>
                    {search.trim() && <Button className="button--secondary empty-action" onClick={clearSearch}>Clear search</Button>}
                  </div>
                </td></tr>
              ) : members.map((member) => (
                <tr key={member.id}>
                  <td>{member.name}</td><td>{member.email}</td><td className="hidden md:table-cell">{member.phone}</td>
                  {user?.role === "admin" && <td><div className="table-actions">
                    <button type="button" className="icon-button" aria-label={`Edit ${member.name}`} onClick={() => handleEdit(member)}><Pencil size={15} /></button>
                    <button type="button" className="icon-button icon-button--danger" aria-label={`Delete ${member.name}`} onClick={(event) => beginDelete(member, event)}><Trash2 size={15} /></button>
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

      {deleteTarget && <ConfirmDialog
        title="Delete this member?"
        message={`“${deleteTarget.name}” will be removed from the member list. This action cannot be undone.`}
        busy={deleting}
        onCancel={closeDelete}
        onConfirm={confirmDelete}
        returnFocusRef={deleteTriggerRef}
      />}
    </div>
  );
}

export default Members;
