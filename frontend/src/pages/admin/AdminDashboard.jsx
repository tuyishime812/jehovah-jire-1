import { useState, useEffect } from 'react';
import { FaUsers, FaClipboardList, FaHeart, FaSignOutAlt, FaHome, FaPlus, FaEdit, FaTrash, FaDollarSign, FaChartLine, FaBell } from 'react-icons/fa';
import { staffService, programsService, donationsService } from '../../supabaseService';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ staff: 0, programs: 0, donations: 0, totalAmount: 0 });
  const [recentDonations, setRecentDonations] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const unsubStaff = staffService.subscribeToStaff((data) => {
      setStats(prev => ({ ...prev, staff: data.length }));
    });
    const unsubPrograms = programsService.subscribeToPrograms((data) => {
      setStats(prev => ({ ...prev, programs: data.length }));
    });
    const unsubDonations = donationsService.subscribeToDonations((data) => {
      setStats(prev => ({ 
        ...prev, 
        donations: data.length,
        totalAmount: data.reduce((sum, d) => sum + (parseFloat(d.amount) || 0), 0)
      }));
      setRecentDonations(data.slice(0, 5));
    });
    return () => {
      unsubStaff();
      unsubPrograms();
      unsubDonations();
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminEmail');
    window.location.href = '/admin';
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <FaHome /> },
    { id: 'staff', label: 'Staff', icon: <FaUsers /> },
    { id: 'programs', label: 'Programs', icon: <FaClipboardList /> },
    { id: 'donations', label: 'Donations', icon: <FaHeart /> }
  ];

  return (
    <div className="admin-dashboard">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)}></div>
      )}
      
      {/* Sidebar */}
      <aside className={`admin-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <img src="/logo.png" alt="JJM" className="sidebar-logo-image" />
          <div className="sidebar-logo-text">
            <span>Jehovah Jireh</span>
            <small>ADMIN</small>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button 
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`} 
              onClick={() => {
                setActiveTab(item.id);
                setIsSidebarOpen(false);
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="nav-item logout" onClick={handleLogout}>
            <span className="nav-icon"><FaSignOutAlt /></span>
            <span className="nav-label">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        {/* Header */}
        <header className="admin-header">
          <div className="header-left">
            <button 
              className="mobile-menu-btn"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            >
              <FaUsers />
            </button>
            <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
          </div>
          <div className="header-right">
            <div className="admin-profile">
              <div className="admin-avatar">
                <FaUsers />
              </div>
              <span className="admin-email">{localStorage.getItem('adminEmail') || 'Admin'}</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="admin-content">
          {activeTab === 'overview' && (
            <OverviewDashboard stats={stats} recentDonations={recentDonations} setActiveTab={setActiveTab} />
          )}
          {activeTab === 'staff' && <StaffManagement />}
          {activeTab === 'programs' && <ProgramsManagement />}
          {activeTab === 'donations' && <DonationsManagement />}
        </div>
      </main>
    </div>
  );
};

// Overview Dashboard Component
const OverviewDashboard = ({ stats, recentDonations, setActiveTab }) => {
  const overviewCards = [
    { 
      title: 'Total Staff', 
      value: stats.staff, 
      icon: <FaUsers />, 
      color: '#1a365d',
      gradient: 'linear-gradient(135deg, #1a365d, #2c5282)',
      link: 'staff'
    },
    { 
      title: 'Active Programs', 
      value: stats.programs, 
      icon: <FaClipboardList />, 
      color: '#c9a227',
      gradient: 'linear-gradient(135deg, #c9a227, #d4b045)',
      link: 'programs'
    },
    { 
      title: 'Total Donations', 
      value: stats.donations, 
      icon: <FaHeart />, 
      color: '#e53e3e',
      gradient: 'linear-gradient(135deg, #e53e3e, #fc8181)',
      link: 'donations'
    },
    { 
      title: 'Total Amount', 
      value: `MWK ${stats.totalAmount.toLocaleString()}`, 
      icon: <FaDollarSign />, 
      color: '#38a169',
      gradient: 'linear-gradient(135deg, #38a169, #48bb78)',
      link: 'donations'
    }
  ];

  return (
    <div className="overview-dashboard">
      <div className="stats-cards-grid">
        {overviewCards.map((card, index) => (
          <div 
            key={index} 
            className="stat-card-dashboard"
            onClick={() => setActiveTab(card.link)}
          >
            <div className="stat-card-icon" style={{ background: card.gradient }}>
              {card.icon}
            </div>
            <div className="stat-card-content">
              <span className="stat-card-label">{card.title}</span>
              <span className="stat-card-value">{card.value}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="recent-activity">
        <div className="section-header-flex">
          <h2>Recent Donations</h2>
          <button className="btn-view-all" onClick={() => setActiveTab('donations')}>
            View All <FaEdit />
          </button>
        </div>
        {recentDonations.length > 0 ? (
          <div className="recent-donations-list">
            {recentDonations.map((donation) => (
              <div key={donation.id} className="recent-donation-item">
                <div className="donor-info">
                  <div className="donor-avatar">
                    <FaHeart />
                  </div>
                  <div>
                    <h4>{donation.is_anonymous ? 'Anonymous' : donation.donor_name}</h4>
                    <p>{donation.donation_type} • {new Date(donation.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className={`donation-status ${donation.status}`}>
                  {donation.amount ? `MWK ${parseFloat(donation.amount).toLocaleString()}` : '-'}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <FaHeart className="empty-icon" />
            <p>No donations yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Staff Management Component
const StaffManagement = () => {
  const [staff, setStaff] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', position: '', email: '', phone: '', bio: '', image_url: '', order: 0 });

  useEffect(() => {
    const unsub = staffService.subscribeToStaff(setStaff);
    return () => unsub();
  }, []);

  const openModal = (member = null) => {
    if (member) {
      setEditing(member);
      setForm({ 
        name: member.name, 
        position: member.position, 
        email: member.email || '', 
        phone: member.phone || '', 
        bio: member.bio || '', 
        image_url: member.image_url || '', 
        order: member.order 
      });
    } else {
      setEditing(null);
      setForm({ name: '', position: '', email: '', phone: '', bio: '', image_url: '', order: staff.length });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) await staffService.updateStaff(editing.id, form);
      else await staffService.addStaff(form);
      setShowModal(false);
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this staff member?')) {
      try { await staffService.deleteStaff(id); } catch (err) { console.error(err); }
    }
  };

  return (
    <div className="management-section">
      <div className="section-header-flex">
        <h2>Staff Members</h2>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <FaPlus /> Add Staff
        </button>
      </div>
      
      {staff.length > 0 ? (
        <div className="staff-grid-admin">
          {staff.map((m) => (
            <div key={m.id} className="staff-card-admin">
              <div className="staff-card-image">
                <img src={m.image_url || 'img/photos/coordinator.png'} alt={m.name} />
              </div>
              <div className="staff-card-body">
                <h3>{m.name}</h3>
                <p className="position">{m.position}</p>
                <p className="email">{m.email || '-'}</p>
              </div>
              <div className="staff-card-actions">
                <button className="btn-icon edit" onClick={() => openModal(m)} title="Edit">
                  <FaEdit />
                </button>
                <button className="btn-icon delete" onClick={() => handleDelete(m.id)} title="Delete">
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <FaUsers className="empty-icon" />
          <p>No staff members yet</p>
        </div>
      )}

      {showModal && (
        <Modal 
          title={`${editing ? 'Edit' : 'Add'} Staff Member`}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
          submitLabel={editing ? 'Update' : 'Add'}
        >
          <div className="form-group">
            <label>Name *</label>
            <input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Position *</label>
            <input type="text" value={form.position} onChange={(e) => setForm({...form, position: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input type="tel" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} />
          </div>
          <div className="form-group">
            <label>Image URL</label>
            <input type="text" value={form.image_url} onChange={(e) => setForm({...form, image_url: e.target.value})} placeholder="img/photos/staff.jpg" />
          </div>
          <div className="form-group">
            <label>Bio</label>
            <textarea value={form.bio} onChange={(e) => setForm({...form, bio: e.target.value})} rows="3" />
          </div>
          <div className="form-group">
            <label>Order</label>
            <input type="number" value={form.order} onChange={(e) => setForm({...form, order: parseInt(e.target.value)})} />
          </div>
        </Modal>
      )}
    </div>
  );
};

// Programs Management Component
const ProgramsManagement = () => {
  const [programs, setPrograms] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', icon: 'FaHome', image_url: '', order: 0, is_active: true });

  useEffect(() => {
    const unsub = programsService.subscribeToPrograms(setPrograms);
    return () => unsub();
  }, []);

  const openModal = (program = null) => {
    if (program) {
      setEditing(program);
      setForm({ 
        title: program.title, 
        description: program.description, 
        icon: program.icon || 'FaHome', 
        image_url: program.image_url || '', 
        order: program.order, 
        is_active: program.is_active !== false 
      });
    } else {
      setEditing(null);
      setForm({ title: '', description: '', icon: 'FaHome', image_url: '', order: programs.length, is_active: true });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) await programsService.updateProgram(editing.id, form);
      else await programsService.addProgram(form);
      setShowModal(false);
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this program?')) {
      try { await programsService.deleteProgram(id); } catch (err) { console.error(err); }
    }
  };

  return (
    <div className="management-section">
      <div className="section-header-flex">
        <h2>Programs</h2>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <FaPlus /> Add Program
        </button>
      </div>
      
      {programs.length > 0 ? (
        <div className="programs-grid-admin">
          {programs.map((p) => (
            <div key={p.id} className="program-card-admin">
              <div className="program-card-header">
                <div className="program-icon-display">{p.icon}</div>
                <span className={`status-badge ${p.is_active ? 'active' : 'inactive'}`}>
                  {p.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <h3>{p.title}</h3>
              <p>{p.description?.substring(0, 100)}...</p>
              <div className="program-card-actions">
                <button className="btn-icon edit" onClick={() => openModal(p)}>
                  <FaEdit /> Edit
                </button>
                <button className="btn-icon delete" onClick={() => handleDelete(p.id)}>
                  <FaTrash /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <FaClipboardList className="empty-icon" />
          <p>No programs yet</p>
        </div>
      )}

      {showModal && (
        <Modal 
          title={`${editing ? 'Edit' : 'Add'} Program`}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
          submitLabel={editing ? 'Update' : 'Add'}
        >
          <div className="form-group">
            <label>Title *</label>
            <input type="text" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Description *</label>
            <textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} rows="4" required />
          </div>
          <div className="form-group">
            <label>Icon</label>
            <select value={form.icon} onChange={(e) => setForm({...form, icon: e.target.value})}>
              <option value="FaHome">Home</option>
              <option value="FaUtensils">Utensils</option>
              <option value="FaBook">Book</option>
              <option value="FaHeart">Heart</option>
              <option value="FaHandsHelping">Hands</option>
              <option value="FaPrayingHands">Praying Hands</option>
            </select>
          </div>
          <div className="form-group">
            <label>Image URL</label>
            <input type="text" value={form.image_url} onChange={(e) => setForm({...form, image_url: e.target.value})} />
          </div>
          <div className="form-group">
            <label>Order</label>
            <input type="number" value={form.order} onChange={(e) => setForm({...form, order: parseInt(e.target.value)})} />
          </div>
          <label className="checkbox-label">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({...form, is_active: e.target.checked})} />
            <span>Active</span>
          </label>
        </Modal>
      )}
    </div>
  );
};

// Donations Management Component
const DonationsManagement = () => {
  const [donations, setDonations] = useState([]);

  useEffect(() => {
    const unsub = donationsService.subscribeToDonations(setDonations);
    return () => unsub();
  }, []);

  return (
    <div className="management-section">
      <div className="section-header-flex">
        <h2>All Donations</h2>
      </div>
      
      {donations.length > 0 ? (
        <div className="donations-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Donor</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((d) => (
                <tr key={d.id}>
                  <td>{new Date(d.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="donor-cell">
                      <div className="donor-avatar-small"><FaHeart /></div>
                      <span>{d.is_anonymous ? 'Anonymous' : d.donor_name}</span>
                    </div>
                  </td>
                  <td><span className="type-badge">{d.donation_type}</span></td>
                  <td className="amount-cell">{d.amount ? `MWK ${parseFloat(d.amount).toLocaleString()}` : '-'}</td>
                  <td><span className={`status-badge ${d.status}`}>{d.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <FaHeart className="empty-icon" />
          <p>No donations yet</p>
        </div>
      )}
    </div>
  );
};

// Modal Component
const Modal = ({ title, children, onClose, onSubmit, submitLabel }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={onSubmit}>
          <div className="modal-body">
            {children}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{submitLabel}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminDashboard;
