export const COMPANY = "Yekuneni";

// Confirmed company contact details for Yekuneni Import and Export PLC.
export const CONTACT = {
  email: "Yekuneniplc@gmail.com",
  phone: "+251 911 259 775",
  whatsapp: "+251 929 131 225",
  whatsappUrl: "https://wa.me/251929131225",
  address: "Kolfe Keranio Sub-city, Woreda 02, Addis Ababa, Ethiopia",
  hours: "Monday – Saturday, working hours",
};

export const NAV = [
  { to: "/", key: "nav.home" },
  { to: "/products", key: "nav.products" },
  { to: "/products", key: "nav.categories", dropdown: true },
  { to: "/about", key: "nav.about" },
  { to: "/process", key: "nav.process" },
  { to: "/contact", key: "nav.contact" },
] as const;
