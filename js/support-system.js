/**
 * SUPPORT TICKET SYSTEM
 * Complete support system with tickets, replies, and admin management
 */

const SupportSystem = {
    /**
     * Ticket statuses
     */
    STATUS: {
        NEW: 'new',
        OPEN: 'open',
        IN_PROGRESS: 'in_progress',
        WAITING_RESPONSE: 'waiting_response',
        RESOLVED: 'resolved',
        CLOSED: 'closed',
        ESCALATED: 'escalated'
    },

    /**
     * Ticket priorities
     */
    PRIORITY: {
        LOW: 'low',
        MEDIUM: 'medium',
        HIGH: 'high',
        URGENT: 'urgent'
    },

    /**
     * Ticket categories
     */
    CATEGORIES: {
        TECHNICAL: 'technical',
        SUBSCRIPTION: 'subscription',
        PAYMENT: 'payment',
        CONTENT: 'content',
        ACCOUNT: 'account',
        COMPLAINT: 'complaint',
        SUGGESTION: 'suggestion',
        OTHER: 'other'
    },

    /**
     * Create new support ticket
     */
    createTicket(ticketData) {
        const user = auth.getCurrentUser();
        if (!user) {
            return { success: false, message: 'User not authenticated' };
        }

        try {
            const tickets = this.getAllTickets();
            
            const newTicket = {
                id: `TICKET-${Date.now()}`,
                userId: user.id,
                userName: user.name,
                userEmail: user.email,
                userRole: user.role,
                category: ticketData.category || this.CATEGORIES.OTHER,
                subject: ticketData.subject || 'No Subject',
                message: ticketData.message,
                priority: ticketData.priority || this.PRIORITY.MEDIUM,
                status: this.STATUS.NEW,
                replies: [],
                attachments: ticketData.attachments || [],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                assignedTo: null,
                tags: []
            };

            tickets.push(newTicket);
            localStorage.setItem('supportTickets', JSON.stringify(tickets));

            return { success: true, ticket: newTicket };
        } catch (error) {
            console.error('Create ticket error:', error);
            return { success: false, message: 'Error creating ticket' };
        }
    },

    /**
     * Get all tickets (admin only)
     */
    getAllTickets() {
        try {
            return JSON.parse(localStorage.getItem('supportTickets')) || [];
        } catch (error) {
            return [];
        }
    },

    /**
     * Get user's tickets
     */
    getUserTickets() {
        const user = auth.getCurrentUser();
        if (!user) return [];

        const allTickets = this.getAllTickets();
        
        // Admin sees all tickets
        if (user.role === 'admin' || user.role === 'super_admin') {
            return allTickets;
        }

        // Users see only their tickets
        return allTickets.filter(t => t.userId === user.id);
    },

    /**
     * Get ticket by ID
     */
    getTicketById(ticketId) {
        const tickets = this.getAllTickets();
        return tickets.find(t => t.id === ticketId);
    },

    /**
     * Update ticket status
     */
    updateTicketStatus(ticketId, newStatus) {
        try {
            const tickets = this.getAllTickets();
            const ticketIndex = tickets.findIndex(t => t.id === ticketId);

            if (ticketIndex === -1) {
                return { success: false, message: 'Ticket not found' };
            }

            tickets[ticketIndex].status = newStatus;
            tickets[ticketIndex].updatedAt = new Date().toISOString();

            localStorage.setItem('supportTickets', JSON.stringify(tickets));

            return { success: true, ticket: tickets[ticketIndex] };
        } catch (error) {
            return { success: false, message: 'Error updating ticket' };
        }
    },

    /**
     * Add reply to ticket
     */
    addReply(ticketId, message) {
        const user = auth.getCurrentUser();
        if (!user) {
            return { success: false, message: 'User not authenticated' };
        }

        try {
            const tickets = this.getAllTickets();
            const ticketIndex = tickets.findIndex(t => t.id === ticketId);

            if (ticketIndex === -1) {
                return { success: false, message: 'Ticket not found' };
            }

            const reply = {
                id: Date.now(),
                userId: user.id,
                userName: user.name,
                userRole: user.role,
                message: message,
                createdAt: new Date().toISOString()
            };

            if (!tickets[ticketIndex].replies) {
                tickets[ticketIndex].replies = [];
            }

            tickets[ticketIndex].replies.push(reply);
            tickets[ticketIndex].updatedAt = new Date().toISOString();

            // Update status based on who replied
            if (user.role === 'admin' || user.role === 'super_admin') {
                if (tickets[ticketIndex].status === this.STATUS.NEW) {
                    tickets[ticketIndex].status = this.STATUS.IN_PROGRESS;
                } else if (tickets[ticketIndex].status === this.STATUS.OPEN) {
                    tickets[ticketIndex].status = this.STATUS.WAITING_RESPONSE;
                }
            } else {
                // User replied
                if (tickets[ticketIndex].status === this.STATUS.WAITING_RESPONSE) {
                    tickets[ticketIndex].status = this.STATUS.IN_PROGRESS;
                }
            }

            localStorage.setItem('supportTickets', JSON.stringify(tickets));

            return { success: true, ticket: tickets[ticketIndex] };
        } catch (error) {
            return { success: false, message: 'Error adding reply' };
        }
    },

    /**
     * Assign ticket to admin
     */
    assignTicket(ticketId, adminId) {
        const user = auth.getCurrentUser();
        if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
            return { success: false, message: 'Admin access required' };
        }

        try {
            const tickets = this.getAllTickets();
            const ticketIndex = tickets.findIndex(t => t.id === ticketId);

            if (ticketIndex === -1) {
                return { success: false, message: 'Ticket not found' };
            }

            tickets[ticketIndex].assignedTo = adminId;
            tickets[ticketIndex].updatedAt = new Date().toISOString();

            if (tickets[ticketIndex].status === this.STATUS.NEW) {
                tickets[ticketIndex].status = this.STATUS.OPEN;
            }

            localStorage.setItem('supportTickets', JSON.stringify(tickets));

            return { success: true, ticket: tickets[ticketIndex] };
        } catch (error) {
            return { success: false, message: 'Error assigning ticket' };
        }
    },

    /**
     * Escalate ticket to super admin
     */
    escalateTicket(ticketId, reason) {
        const user = auth.getCurrentUser();
        if (!user || user.role !== 'admin') {
            return { success: false, message: 'Admin access required' };
        }

        try {
            const tickets = this.getAllTickets();
            const ticketIndex = tickets.findIndex(t => t.id === ticketId);

            if (ticketIndex === -1) {
                return { success: false, message: 'Ticket not found' };
            }

            tickets[ticketIndex].status = this.STATUS.ESCALATED;
            tickets[ticketIndex].escalatedBy = user.id;
            tickets[ticketIndex].escalationReason = reason;
            tickets[ticketIndex].escalatedAt = new Date().toISOString();
            tickets[ticketIndex].updatedAt = new Date().toISOString();

            localStorage.setItem('supportTickets', JSON.stringify(tickets));

            return { success: true, ticket: tickets[ticketIndex] };
        } catch (error) {
            return { success: false, message: 'Error escalating ticket' };
        }
    },

    /**
     * Delete ticket (admin only)
     */
    deleteTicket(ticketId) {
        const user = auth.getCurrentUser();
        if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
            return { success: false, message: 'Admin access required' };
        }

        try {
            let tickets = this.getAllTickets();
            tickets = tickets.filter(t => t.id !== ticketId);
            localStorage.setItem('supportTickets', JSON.stringify(tickets));

            return { success: true };
        } catch (error) {
            return { success: false, message: 'Error deleting ticket' };
        }
    },

    /**
     * Get ticket statistics
     */
    getStatistics() {
        const tickets = this.getAllTickets();

        return {
            total: tickets.length,
            new: tickets.filter(t => t.status === this.STATUS.NEW).length,
            open: tickets.filter(t => t.status === this.STATUS.OPEN).length,
            inProgress: tickets.filter(t => t.status === this.STATUS.IN_PROGRESS).length,
            waitingResponse: tickets.filter(t => t.status === this.STATUS.WAITING_RESPONSE).length,
            resolved: tickets.filter(t => t.status === this.STATUS.RESOLVED).length,
            closed: tickets.filter(t => t.status === this.STATUS.CLOSED).length,
            escalated: tickets.filter(t => t.status === this.STATUS.ESCALATED).length,
            byCategory: this.getTicketsByCategory(tickets),
            byPriority: this.getTicketsByPriority(tickets)
        };
    },

    /**
     * Get tickets by category
     */
    getTicketsByCategory(tickets) {
        const categories = {};
        Object.values(this.CATEGORIES).forEach(cat => {
            categories[cat] = tickets.filter(t => t.category === cat).length;
        });
        return categories;
    },

    /**
     * Get tickets by priority
     */
    getTicketsByPriority(tickets) {
        const priorities = {};
        Object.values(this.PRIORITY).forEach(pri => {
            priorities[pri] = tickets.filter(t => t.priority === pri).length;
        });
        return priorities;
    },

    /**
     * Search tickets
     */
    searchTickets(query) {
        const tickets = this.getAllTickets();
        const lowerQuery = query.toLowerCase();

        return tickets.filter(ticket => 
            ticket.id.toLowerCase().includes(lowerQuery) ||
            ticket.subject.toLowerCase().includes(lowerQuery) ||
            ticket.message.toLowerCase().includes(lowerQuery) ||
            ticket.userName.toLowerCase().includes(lowerQuery) ||
            ticket.userEmail.toLowerCase().includes(lowerQuery)
        );
    },

    /**
     * Filter tickets
     */
    filterTickets(filters) {
        let tickets = this.getAllTickets();

        if (filters.status) {
            tickets = tickets.filter(t => t.status === filters.status);
        }

        if (filters.category) {
            tickets = tickets.filter(t => t.category === filters.category);
        }

        if (filters.priority) {
            tickets = tickets.filter(t => t.priority === filters.priority);
        }

        if (filters.assignedTo) {
            tickets = tickets.filter(t => t.assignedTo === filters.assignedTo);
        }

        if (filters.userId) {
            tickets = tickets.filter(t => t.userId === filters.userId);
        }

        return tickets;
    },

    /**
     * Get unread tickets count for user
     */
    getUnreadCount() {
        const user = auth.getCurrentUser();
        if (!user) return 0;

        const tickets = this.getUserTickets();

        // For users: count tickets with new admin replies
        if (user.role === 'student' || user.role === 'teacher') {
            return tickets.filter(ticket => {
                if (!ticket.replies || ticket.replies.length === 0) return false;
                
                const lastReply = ticket.replies[ticket.replies.length - 1];
                return (lastReply.userRole === 'admin' || lastReply.userRole === 'super_admin') &&
                       ticket.status !== this.STATUS.CLOSED &&
                       ticket.status !== this.STATUS.RESOLVED;
            }).length;
        }

        // For admins: count new and open tickets
        if (user.role === 'admin' || user.role === 'super_admin') {
            return tickets.filter(t => 
                t.status === this.STATUS.NEW || 
                t.status === this.STATUS.OPEN
            ).length;
        }

        return 0;
    }
};

// Helper functions
function formatCategory(category) {
    const categories = {
        'technical': 'Technical Issue',
        'subscription': 'Subscription',
        'payment': 'Payment',
        'content': 'Content',
        'account': 'Account',
        'complaint': 'Complaint',
        'suggestion': 'Suggestion',
        'other': 'Other'
    };
    return categories[category] || category;
}

function getStatusBadge(status) {
    const badges = {
        'new': '<span class="badge badge-primary">New</span>',
        'open': '<span class="badge badge-info">Open</span>',
        'in_progress': '<span class="badge badge-warning">In Progress</span>',
        'waiting_response': '<span class="badge badge-secondary">Waiting Response</span>',
        'resolved': '<span class="badge badge-success">Resolved</span>',
        'closed': '<span class="badge badge-secondary">Closed</span>',
        'escalated': '<span class="badge badge-danger">Escalated</span>'
    };
    return badges[status] || status;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Export for use in other files
if (typeof window !== 'undefined') {
    window.SupportSystem = SupportSystem;
}
