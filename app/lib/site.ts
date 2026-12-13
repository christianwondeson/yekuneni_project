export const COMPANY = "Yekuneni";

// Placeholders until the company confirms real details.
export const CONTACT = {
  email: "Yekuneniplc@gmail.com",
  phone: "+251 91 145 7087 / +251 91 125 9775",
  whatsapp: "",
  address: "Bole Road, Aberus Building, Room No. 505/B, Addis Ababa",
  hours: "",
};

export const NAV = [
  { to: "/", key: "nav.home" },
  { to: "/products", key: "nav.products" },
  { to: "/products", key: "nav.categories", dropdown: true },
  { to: "/about", key: "nav.about" },
  { to: "/process", key: "nav.process" },
  { to: "/contact", key: "nav.contact" },
] as const;
