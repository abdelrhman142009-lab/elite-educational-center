/**
 * ADMIN SUPPORT DASHBOARD
 * Manage all support tickets
 */

let currentTicketId = null;

// Initialize on page load
window.addEventListener('DOMContentLoaded', function() {
    loadStatistics();
    loadAllTickets();
    
    // Setup search
    const searchInput = document.getElementById('searchTickets');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }
});

// Load statistics
function loadStatistics() {
    const stats = SupportSystem.getStatistics();
    const container = document.getElementById('supportStats');

    container.innerHTML = `
        <div class="stat-card">
            <div class="stat-icon">📊</div>
            <div class="stat-info">
                <div class="stat-value">${stats.total}</div>
                <div class="stat-label" data-translate="support.totalTickets">Total Tickets</div>
            </div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">🆕</div>
            <div class="stat-info">
                <div class="stat-value">${stats.new}</div>
                <div class="stat-label" data-translate="support.newTickets">New</div>
            </div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">⏳</div>
            <div class="stat-info">
                <div class="stat-value">${stats.inProgress}</div>
                <div class="stat-label" data-translate="support.inProgress">In Progress</div>
            </div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">✅</div>
            <div class="stat-info">
                <div class="stat-value">${stats.resolved}</div>
                <div class="stat-label" data-translate="support.resolved">Resolved</div>
            </div>
        </div>
        <div class="stat-card">
            <div class="stat-icon">🚨</div>
            <div class="stat-info">
                <div class="stat-value">${stats.escalated}</div>
                <div class="stat-label" data-translate="support.escalated">Escalated</div>
            </div>
        </div>
    `;

    LanguageManager.updateTranslatableElements();
}

// Load all tickets
function loadAllTickets() {
    const tickets = SupportSystem.getAllTickets();
    displayTickets(tickets);
}

// Display tickets
function displayTickets(tickets) {
    const container = document.getElementById('ticketsList');

    if (tickets.length === 0) {
        container.innerHTML = `
            <div class="card" style="text-align: center; padding: 3rem;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">📭</div>
                <h3 data-translate="support.noTickets">No Support Tickets</h3>
                <p class="text-muted" data-translate="support.noTicketsDesc">No tickets have been created yet.</p>
            </div>
        `;
        LanguageManager.updateTranslatableElements();
        return;
    }

    // Sort by date (newest first)
    tickets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    container.innerHTML = tickets.map(ticket => createTicketCard(ticket)).join('');
    LanguageManager.updateTranslatableElements();
}

// Create ticket card
function createTicketCard(ticket) {
    const priorityColors = {
        'low': '#28a745',
        'medium': '#ffc107',
        'high': '#fd7e14',
        'urgent': '#dc3545'
    };

    const priorityColor = priorityColors[ticket.priority] || '#6c757d';

    return `
        <div class="card" style="margin-bottom: 1rem; border-left: 4px solid ${priorityColor};">
            <div class="card-body">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                    <div style="flex: 1;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                            <strong style="font-size: 1.1rem;">${ticket.id}</strong>
                            ${getStatusBadge(ticket.status)}
                            <span class="badge" style="background: ${priorityColor}; text-transform: uppercase; font-size: 0.7rem;">${ticket.priority}</span>
                        </div>
                        <h4 style="margin: 0.5rem 0;">${ticket.subject}</h4>
                        <div style="display: flex; gap: 1rem; flex-wrap: wrap; font-size: 0.9rem; color: var(--text-secondary);">
                            <span>👤 ${ticket.userName} (${ticket.userRole})</span>
                            <span>📁 ${formatCategory(ticket.category)}</span>
                            <span>📅 ${formatDate(ticket.createdAt)}</span>
                        </div>
                    </div>
                </div>
                
                <p style="margin: 1rem 0; color: var(--text-secondary);">
                    ${ticket.message.substring(0, 200)}${ticket.message.length > 200 ? '...' : ''}
                </p>

                ${ticket.replies && ticket.replies.length > 0 ? `
                    <div style="background: var(--light-bg); padding: 0.75rem; border-radius: 5px; margin: 1rem 0;">
                        <strong>💬 ${ticket.replies.length} <span data-translate="support.replies">Replies</span></strong>
                    </div>
                ` : ''}

                <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 1rem;">
                    <button class="btn btn-primary btn-sm" onclick="viewTicketDetails('${ticket.id}')">
                        <span data-translate="support.viewDetails">View Details</span>
                    </button>
                    ${ticket.status !== 'closed' && ticket.status !== 'resolved' ? `
                        <button class="btn btn-success btn-sm" onclick="quickReply('${ticket.id}')">
                            <span data-translate="support.reply">Reply</span>
                        </button>
                    ` : ''}
                    ${ticket.status === 'new' ? `
                        <button class="btn btn-info btn-sm" onclick="changeStatus('${ticket.id}', 'open')">
                            <span data-translate="support.markOpen">Mark as Open</span>
                        </button>
                    ` : ''}
                    ${ticket.status === 'in_progress' || ticket.status === 'waiting_response' ? `
                        <button class="btn btn-success btn-sm" onclick="changeStatus('${ticket.id}', 'resolved')">
                            <span data-translate="support.markResolved">Mark as Resolved</span>
                        </button>
                    ` : ''}
                    ${ticket.status !== 'escalated' && ticket.status !== 'closed' ? `
                        <button class="btn btn-warning btn-sm" onclick="escalateTicket('${ticket.id}')">
                            <span data-translate="support.escalate">Escalate</span>
                        </button>
                    ` : ''}
                    <button class="btn btn-danger btn-sm" onclick="deleteTicket('${ticket.id}')">
                        <span data-translate="common.delete">Delete</span>
                    </button>
                </div>
            </div>
        </div>
    `;
}

// View ticket details
function viewTicketDetails(ticketId) {
    const ticket = SupportSystem.getTicketById(ticketId);
    if (!ticket) return;

    currentTicketId = ticketId;

    const modal = document.getElementById('ticketModal');
    const modalTitle = document.getElementById('modalTicketId');
    const modalBody = document.getElementById('ticketDetails');

    modalTitle.textContent = ticket.id;

    modalBody.innerHTML = `
        <div style="margin-bottom: 2rem;">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div>
                    <h3>${ticket.subject}</h3>
                    <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
                        ${getStatusBadge(ticket.status)}
                        <span class="badge badge-secondary">${ticket.priority}</span>
                        <span class="badge badge-info">${formatCategory(ticket.category)}</span>
                    </div>
                </div>
            </div>

            <div style="background: var(--light-bg); padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                <strong>User Information:</strong><br>
                Name: ${ticket.userName}<br>
                Email: ${ticket.userEmail}<br>
                Role: ${ticket.userRole}<br>
                Created: ${formatDate(ticket.createdAt)}
            </div>

            <div style="background: var(--card-bg); padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                <strong>Message:</strong>
                <p style="margin-top: 0.5rem;">${ticket.message}</p>
            </div>

            ${ticket.replies && ticket.replies.length > 0 ? `
                <div style="margin-bottom: 1rem;">
                    <strong>Conversation History:</strong>
                    <div style="margin-top: 1rem;">
                        ${ticket.replies.map(reply => `
                            <div style="background: ${reply.userRole === 'admin' || reply.userRole === 'super_admin' ? 'rgba(178, 34, 34, 0.1)' : 'var(--light-bg)'}; padding: 1rem; border-radius: 8px; margin-bottom: 0.5rem;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                    <strong>${reply.userName} (${reply.userRole})</strong>
                                    <small>${formatDate(reply.createdAt)}</small>
                                </div>
                                <p style="margin: 0;">${reply.message}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}

            ${ticket.status !== 'closed' && ticket.status !== 'resolved' ? `
                <div style="margin-top: 2rem;">
                    <strong>Add Reply:</strong>
                    <textarea id="replyMessage" rows="4" style="width: 100%; margin-top: 0.5rem;" placeholder="Type your reply..."></textarea>
                    <div style="display: flex; gap: 0.5rem; margin-top: 1rem;">
                        <button class="btn btn-primary" onclick="sendReply()">Send Reply</button>
                        <button class="btn btn-success" onclick="sendReplyAndResolve()">Send & Mark Resolved</button>
                    </div>
                </div>
            ` : ''}

            <div style="margin-top: 2rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                <strong>Actions:</strong>
                <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem; flex-wrap: wrap;">
                    <select id="statusChange" style="flex: 1; min-width: 150px;">
                        <option value="">Change Status...</option>
                        <option value="new">New</option>
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="waiting_response">Waiting Response</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                    </select>
                    <button class="btn btn-secondary" onclick="updateTicketStatus()">Update Status</button>
                    ${ticket.status !== 'escalated' ? `
                        <button class="btn btn-warning" onclick="escalateTicket('${ticket.id}')">Escalate to Super Admin</button>
                    ` : ''}
                </div>
            </div>
        </div>
    `;

    modal.style.display = 'block';
    LanguageManager.updateTranslatableElements();
}

// Close ticket modal
function closeTicketModal() {
    document.getElementById('ticketModal').style.display = 'none';
    currentTicketId = null;
}

// Send reply
function sendReply() {
    const message = document.getElementById('replyMessage').value.trim();
    if (!message) {
        showAlert('Please enter a reply message', 'warning');
        return;
    }

    const result = SupportSystem.addReply(currentTicketId, message);
    if (result.success) {
        showAlert('Reply sent successfully', 'success');
        viewTicketDetails(currentTicketId); // Refresh
        loadStatistics();
        loadAllTickets();
    } else {
        showAlert(result.message, 'error');
    }
}

// Send reply and resolve
function sendReplyAndResolve() {
    const message = document.getElementById('replyMessage').value.trim();
    if (!message) {
        showAlert('Please enter a reply message', 'warning');
        return;
    }

    const replyResult = SupportSystem.addReply(currentTicketId, message);
    if (replyResult.success) {
        const statusResult = SupportSystem.updateTicketStatus(currentTicketId, 'resolved');
        if (statusResult.success) {
            showAlert('Reply sent and ticket marked as resolved', 'success');
            closeTicketModal();
            loadStatistics();
            loadAllTickets();
        }
    } else {
        showAlert(replyResult.message, 'error');
    }
}

// Update ticket status
function updateTicketStatus() {
    const newStatus = document.getElementById('statusChange').value;
    if (!newStatus) {
        showAlert('Please select a status', 'warning');
        return;
    }

    const result = SupportSystem.updateTicketStatus(currentTicketId, newStatus);
    if (result.success) {
        showAlert('Status updated successfully', 'success');
        closeTicketModal();
        loadStatistics();
        loadAllTickets();
    } else {
        showAlert(result.message, 'error');
    }
}

// Quick reply
function quickReply(ticketId) {
    const message = prompt('Enter your reply:');
    if (!message) return;

    const result = SupportSystem.addReply(ticketId, message);
    if (result.success) {
        showAlert('Reply sent successfully', 'success');
        loadStatistics();
        loadAllTickets();
    } else {
        showAlert(result.message, 'error');
    }
}

// Change status
function changeStatus(ticketId, newStatus) {
    const result = SupportSystem.updateTicketStatus(ticketId, newStatus);
    if (result.success) {
        showAlert('Status updated successfully', 'success');
        loadStatistics();
        loadAllTickets();
    } else {
        showAlert(result.message, 'error');
    }
}

// Escalate ticket
function escalateTicket(ticketId) {
    const reason = prompt('Enter escalation reason:');
    if (!reason) return;

    const result = SupportSystem.escalateTicket(ticketId, reason);
    if (result.success) {
        showAlert('Ticket escalated to Super Admin', 'success');
        loadStatistics();
        loadAllTickets();
        if (currentTicketId === ticketId) {
            closeTicketModal();
        }
    } else {
        showAlert(result.message, 'error');
    }
}

// Delete ticket
function deleteTicket(ticketId) {
    showConfirm('Are you sure you want to delete this ticket? This action cannot be undone.', () => {
        const result = SupportSystem.deleteTicket(ticketId);
        if (result.success) {
            showAlert('Ticket deleted successfully', 'success');
            loadStatistics();
            loadAllTickets();
            if (currentTicketId === ticketId) {
                closeTicketModal();
            }
        } else {
            showAlert(result.message, 'error');
        }
    });
}

// Filter tickets
function filterTickets() {
    const status = document.getElementById('filterStatus').value;
    const category = document.getElementById('filterCategory').value;

    const filters = {};
    if (status !== 'all') filters.status = status;
    if (category !== 'all') filters.category = category;

    const tickets = SupportSystem.filterTickets(filters);
    displayTickets(tickets);
}

// Reset filters
function resetFilters() {
    document.getElementById('filterStatus').value = 'all';
    document.getElementById('filterCategory').value = 'all';
    document.getElementById('searchTickets').value = '';
    loadAllTickets();
}

// Handle search
function handleSearch(e) {
    const query = e.target.value.trim();
    if (!query) {
        loadAllTickets();
        return;
    }

    const tickets = SupportSystem.searchTickets(query);
    displayTickets(tickets);
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Close modal on outside click
window.onclick = function(event) {
    const modal = document.getElementById('ticketModal');
    if (event.target === modal) {
        closeTicketModal();
    }
}
