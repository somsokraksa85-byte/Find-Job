/** Where someone lands after signing in. `from` is the page that asked for it. */
export const afterSignIn = (user, from) => {
  if (user.role === "seeker") return from && !/^\/(admin|employer)(\/|$)/.test(from) ? from : "/jobs";
  const own = `/${user.role}`;
  return from === own || from?.startsWith(`${own}/`) ? from : own;
};

export const emailError = (email) => {
  if (!email.trim()) return "សូមបញ្ចូលអ៊ីមែលរបស់អ្នក";
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return "អ៊ីមែលមិនត្រឹមត្រូវទេ ឧ. name@gmail.com";
  return undefined;
};

/** Only the fields with an error, so an empty object means everything is fine */
export const onlyErrors = (errors) => Object.fromEntries(Object.entries(errors).filter(([, text]) => text));

/** Puts the cursor in the first field that needs attention */
export const focusFirst = (form, errors) => {
  const first = [...(form?.elements || [])].find((input) => errors[input.name || input.id]);
  setTimeout(() => first?.focus());
};

const TEXTS = [
  [/invalid login credentials/i, "អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ"],
  [/your account is/i, "គណនីនេះត្រូវបានបិទ។ សូមទាក់ទងមកយើង"],
  [/registration is closed/i, "ការចុះឈ្មោះត្រូវបានបិទបណ្តោះអាសន្ន"],
  [/employers cannot register/i, "និយោជកមិនអាចចុះឈ្មោះបានទេ នៅពេលនេះ"],
  [/invalid token/i, "តំណនេះផុតកំណត់ ឬត្រូវបានប្រើរួចហើយ"],
  [/please wait|too many/i, "អ្នកបានព្យាយាមញឹកញាប់ពេក។ សូមរង់ចាំមួយនាទី"],
  [/network|timeout/i, "មិនអាចភ្ជាប់ទៅម៉ាស៊ីនមេបានទេ។ សូមពិនិត្យអ៊ីនធឺណិត"],
];
/** An answer of the server in Khmer */
export const accountError = (message = "") => TEXTS.find(([pattern]) => pattern.test(message))?.[1] || "មានបញ្ហាបន្តិចបន្តួច។ សូមព្យាយាមម្តងទៀត";

const TYPOS = { gmail: /^(gmial|gmai|gmal|gamil|gnail|gmaill|gmil)\.(com?|cm)$|^gmail\.(co|cm|con|comm)$/i };
/** name@gmial.com: the address that was probably meant */
export const meantEmail = (email) => {
  const [name, domain] = email.trim().split("@");
  return name && domain && TYPOS.gmail.test(domain) ? `${name}@gmail.com` : null;
};

/** 0 nothing, 1 weak, 2 fair, 3 strong */
export const passwordStrength = (password) => {
  if (!password) return 0;
  if (password.length < 8 || /^(password|12345|qwerty|abc123)/i.test(password) || /^(.)\1+$/.test(password)) return 1;
  const kinds = [/\p{Ll}/u, /\p{Lu}/u, /\d/, /[^\p{L}\d]/u].filter((kind) => kind.test(password)).length;
  return kinds >= 3 || (kinds === 2 && password.length >= 12) ? 3 : 2;
};

export const newPasswordErrors = ({ password, password_confirmation: again }) => ({
  password: password.length < 8 ? "យ៉ាងហោចណាស់ 8 តួអក្សរ" : undefined,
  password_confirmation: password !== again || !again ? "ពាក្យសម្ងាត់ទាំងពីរមិនដូចគ្នាទេ" : undefined,
});
