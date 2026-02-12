/**
 * USER SUPPORT TICKETS PAGE
 * For students and teachers to view their tickets
 */

// Load tickets on page load
window.addEventListener('DOMContentLoaded', function() {
    loadTickets();
});

function loadTickets() {
    const tickets = SupportSystem.getUserTickets();
    const container = document.getElementById('ticketsList');

    if (tickets.length === 0) {
        container.innerHTML = `
            <div class="card" style="text-align: center; padding: 3rem;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">📭</div>
                <h3 data-translate="support.noTickets">No Support Tickets</h3>
                <p class="text-muted" data-translate="support.noTicketsYet">You haven't created any support tickets yet.</p>
                <a href="contact.html" class="btn btn-primary" style="margin-top: 1rem;">
                    <span data-translate="support.createFirst">Create Your First Ticket</span>
                </a>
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
                        </div>
                        <h4 style="margin: 0.5rem 0;">${ticket.subject || 'Support Request'}</h4>
                        <div style="display: flex; gap: 1rem; flex-wrap: wrap; font-size: 0.9rem; color: var(--text-secondary);">
                            <span>📁 ${formatCategory(ticket.category)}</span>
                            <span>📅 ${formatDate(ticket.createdAt)}</span>
                        </div>
                    </div>
                </div>
                
                <p style="margin: 1rem 0; color: var(--text-secondary);">
                    ${ticket.message.substring(0, 200)}${ticket.message.length > 200 ? '...' : ''}
                </p>

                ${ticket.replies && ticket.replies.length > 0 ? `
                    <div style="background: rgba(178, 34, 34, 0.1); padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                        <strong style="color: var(--accent-color);" data-translate="support.adminReply">Admin Reply:</strong>
                        <p style="margin: 0.5rem 0 0 0;">${ticket.replies[ticket.replies.length - 1].message}</p>
                        <small style="color: var(--text-secondary);">${formatDate(ticket.replies[ticket.replies.length - 1].createdAt)}</small>
                    </div>
                ` : ''}

                <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 1rem;">
                    <button class="btn btn-secondary btn-sm" onclick="viewTicket('${ticket.id}')">
                        <span data-translate="support.viewDetailsBtn">👁️ View Details</span>
                    </button>
                    ${ticket.status !== 'closed' && ticket.status !== 'resolved' ? `
                        <button class="btn btn-success btn-sm" onclick="closeTicket('${ticket.id}')">
                            <span data-translate="support.markResolvedBtn">✓ Mark as Resolved</span>
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `;
}

function viewTicket(ticketId) {
    const ticket = SupportSystem.getTicketById(ticketId);
    if (!ticket) return;

    const currentLang = LanguageManager.getCurrentLanguage();
    const translations = LanguageManager.translations[currentLang];

    const modalContent = `
        <div style="text-align: left;">
            <h3>${ticket.id}</h3>
            <div style="margin: 1rem 0;">
                <p><strong>${translations['support.category'] || 'Category'}:</strong> ${formatCategory(ticket.category)}</p>
                <p><strong>${translations['support.status'] || 'Status'}:</strong> ${ticket.status}</p>
                <p><strong>${translations['support.priority'] || 'Priority'}:</strong> ${ticket.priority}</p>
                <p><strong>Date:</strong> ${formatDate(ticket.createdAt)}</p>
            </div>
            <hr>
            <p><strong>${translations['support.message'] || 'Message'}:</strong></p>
            <p style="background: var(--light-bg); padding: 1rem; border-radius: 8px;">${ticket.message}</p>
            ${ticket.replies && ticket.replies.length > 0 ? `
                <hr>
                <p><strong>${translations['support.replies'] || 'Replies'}:</strong></p>
                ${ticket.replies.map(r => `
                    <div style="background: ${r.userRole === 'admin' || r.userRole === 'super_admin' ? 'rgba(178, 34, 34, 0.1)' : 'var(--light-bg)'}; padding: 1rem; margin: 0.5rem 0; border-radius: 8px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <strong>${r.userName} (${r.userRole})</strong>
                            <small>${formatDate(r.createdAt)}</small>
                        </div>
                        <p style="margin: 0;">${r.message}</p>
                    </div>
                `).join('')}
            ` : ''}
        </div>
    `;

    showConfirm(modalContent, () => {}, () => {});
}

function closeTicket(ticketId) {
    const currentLang = LanguageManager.getCurrentLanguage();
    const translations = LanguageManager.translations[currentLang];

    showConfirm(
        translations['support.confirmResolve'] || 'Are you sure you want to mark this ticket as resolved?',
        () => {
            const result = SupportSystem.updateTicketStatus(ticketId, 'closed');
            if (result.success) {
                showAlert(translations['support.ticketMarkedResolved'] || 'Ticket marked as resolved', 'success');
                loadTickets();
            } else {
                showAlert(result.message, 'error');
            }
        }
    );
}
