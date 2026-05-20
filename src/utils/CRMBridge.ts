// --- Data Model Type Definitions ---
export interface ClientProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  company_name?: string;
}

export interface LeadProfile {
  id: string;
  client_id: string; // Ties the lead back to a specific business client
  lead_name: string;
  lead_phone: string;
  lead_email: string;
}

// --- Main Structural Engine ---
export class CRMBridge {
  /**
   * Reusable text sanitizer to strip formatting and handle international dialing strings
   */
  private static formatPhoneForSystem(phone: string): string {
    return phone.replace(/[^\d+]/g, '');
  }

  /**
   * Flow 1: INTERNAL ADMIN ACTIONS (Managing Your Clients)
   */
  public static AdminActions = {
    // Free outbound cellular bridge call straight to your client
    callClient: (client: { name: string; phone: string; email: string }): void => {
      const cleanNumber = CRMBridge.formatPhoneForSystem(client.phone);
      window.location.href = `tel:${cleanNumber}`;
    },

    // Drops Admin into a WhatsApp window with a dedicated Account Management template text
    whatsappClient: (client: { name: string; phone: string; email: string }): void => {
      const cleanNumber = CRMBridge.formatPhoneForSystem(client.phone);
      const message = `Hello ${client.name}, this is your Account Manager from Social Handle by parchar24.com. We have fresh updates regarding your digital marketing workspace performance!`;
      window.open(`https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    },

    // Opens native email client with an Admin/Support signature line
    emailClient: (client: { name: string; phone: string; email: string }): void => {
      const subject = encodeURIComponent("Social Handle Platform Account Update");
      window.location.href = `mailto:${client.email}?subject=${subject}`;
    }
  };

  /**
   * Flow 2: EXTERNAL CLIENT ACTIONS (Clients managing their generated Incoming Leads)
   */
  public static ClientActions = {
    // Hardware sim relay call from the business owner straight to their buyer
    callLead: (lead: { name: string; phone: string; email: string }): void => {
      const cleanNumber = CRMBridge.formatPhoneForSystem(lead.phone);
      window.location.href = `tel:${cleanNumber}`;
    },

    // Free sales outreach message template sent automatically from the client's WhatsApp handle
    whatsappLead: (lead: { name: string; phone: string; email: string }): void => {
      const cleanNumber = CRMBridge.formatPhoneForSystem(lead.phone);
      const message = `Hello ${lead.name}, thank you for checking out our services! We received your request via our digital channels and would love to share details with you.`;
      window.open(`https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    },

    // Launches instant email context tailored specifically for consumer responses
    emailLead: (lead: { name: string; phone: string; email: string }): void => {
      const subject = encodeURIComponent("Regarding your request for information");
      window.location.href = `mailto:${lead.email}?subject=${subject}`;
    }
  };
}
