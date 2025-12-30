const { SupportTicket } = require('../models');

module.exports = {
  Query: {
    supportTickets: async (_, { page = 1, limit = 10, status }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      const query = {};
      if (status) {
        query.status = status;
      }

      const [tickets, totalCount] = await Promise.all([
        SupportTicket.find(query)
          .populate('user')
          .populate('order')
          .populate('assignedTo')
          .skip((page - 1) * limit)
          .limit(limit)
          .sort({ createdAt: -1 }),
        SupportTicket.countDocuments(query)
      ]);

      return {
        tickets,
        totalCount,
        page,
        totalPages: Math.ceil(totalCount / limit)
      };
    },

    supportTicket: async (_, { id }) => {
      return SupportTicket.findById(id)
        .populate('user')
        .populate('order')
        .populate('assignedTo')
        .populate('messages.user');
    },

    userSupportTickets: async (_, __, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');
      return SupportTicket.find({ user: userId })
        .populate('order')
        .sort({ createdAt: -1 });
    }
  },

  Mutation: {
    createSupportTicket: async (_, { ticketInput }, { userId, isAuth }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const ticket = new SupportTicket({
        ...ticketInput,
        user: userId
      });

      await ticket.save();
      return ticket.populate(['user', 'order']);
    },

    updateSupportTicketStatus: async (_, { id, status }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      return SupportTicket.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      ).populate(['user', 'order', 'assignedTo']);
    },

    assignSupportTicket: async (_, { id, assignedTo }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      return SupportTicket.findByIdAndUpdate(
        id,
        { assignedTo, status: 'IN_PROGRESS' },
        { new: true }
      ).populate(['user', 'order', 'assignedTo']);
    },

    addTicketMessage: async (_, { id, messageInput }, { userId, isAuth, userType }) => {
      if (!isAuth) throw new Error('Unauthenticated');

      const message = {
        message: messageInput.message,
        user: userId,
        isAdmin: userType === 'ADMIN'
      };

      return SupportTicket.findByIdAndUpdate(
        id,
        { $push: { messages: message } },
        { new: true }
      ).populate(['user', 'order', 'assignedTo', 'messages.user']);
    },

    closeSupportTicket: async (_, { id }, { isAuth, userType }) => {
      if (!isAuth || userType !== 'ADMIN') throw new Error('Unauthorized');

      return SupportTicket.findByIdAndUpdate(
        id,
        { status: 'CLOSED' },
        { new: true }
      ).populate(['user', 'order', 'assignedTo']);
    }
  }
};
