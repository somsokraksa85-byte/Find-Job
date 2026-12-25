import React, { useState } from "react";
import { contacts } from "../services/api";
import { useSettings } from "../context/SettingsContext";
import { SOCIALS } from "../components/common/SocialIcons";
import { ExternalLink, Loader2, Mail, MapPin, Phone, Send } from "lucide-react";
import toast from "react-hot-toast";
import FormField from "../components/common/FormField";
import { Button } from "@/components/ui/button";

const contactDetails = (site) =>
  [
    { icon: Mail, label: "អ៊ីមែល", value: site.contact_email, href: `mailto:${site.contact_email}` },
    {
      icon: Phone,
      label: "ទូរសព្ទ",
      value: site.contact_phone,
      href: `tel:${site.contact_phone.replace(/[^+\d]/g, "")}`,
    },
    ...SOCIALS.filter(({ key }) => site[key]).map(({ key, label }) => ({
      icon: ExternalLink,
      label,
      value: site[key].replace(/^https?:\/\/(www\.|web\.)?/i, "").replace(/\/$/, ""),
      href: site[key],
    })),
    { icon: MapPin, label: "អាសយដ្ឋាន", value: site.address },
  ].filter((item) => item.value);

const Contact = () => {
  const details = contactDetails(useSettings());
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = "សូមបញ្ចូលឈ្មោះរបស់អ្នក";
    if (!formData.email) newErrors.email = "សូមបញ្ចូលអ៊ីមែលរបស់អ្នក";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវឡើយ";
    if (!formData.subject) newErrors.subject = "សូមបញ្ចូលប្រធានបទ";
    if (!formData.message) newErrors.message = "សូមបញ្ចូលខ្លឹមសារសារ";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await contacts.submit(formData);
      toast.success("ផ្ញើសារបានជោគជ័យ!");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      toast.error(error.response?.data?.message || "បរាជ័យក្នុងការផ្ញើសារ");
    } finally {
      setLoading(false);
    }
  };

  const field = (name) => ({
    name,
    value: formData[name],
    error: errors[name],
    onChange: (e) => setFormData({ ...formData, [name]: e.target.value }),
  });

  return (
    <div className="page-width py-6 md:py-12">
      <h1 className="text-2xl md:text-4xl font-bold text-slate-900 leading-snug">ទាក់ទងមកយើង</h1>
      <p className="text-slate-500 mt-1">មានសំណួរ ឬមតិយោបល់? ផ្ញើសារមកយើងបានគ្រប់ពេល។</p>

      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6 mt-8 items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white border border-slate-200 rounded-2xl p-5 md:p-8 space-y-5"
        >
          <div className="grid sm:grid-cols-2 gap-5">
            <FormField label="ឈ្មោះ" autoComplete="name" {...field("name")} />
            <FormField label="អ៊ីមែល" type="email" autoComplete="email" {...field("email")} />
          </div>
          <FormField label="ប្រធានបទ" {...field("subject")} />
          <FormField label="សាររបស់អ្នក" type="textarea" {...field("message")} />
          <Button type="submit" size="xl" disabled={loading} className="w-full sm:w-auto h-12 px-8">
            {loading ? <Loader2 className="animate-spin" /> : <Send />}
            ផ្ញើសារ
          </Button>
        </form>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <ul className="divide-y divide-slate-100">
            {details.map(({ icon: Icon, label, value, href }) => (
              <li key={label} className="flex items-center gap-4 px-5 py-4">
                <Icon className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm text-slate-500">{label}</p>
                  {href ? (
                    <a href={href} className="font-semibold text-slate-900 hover:text-blue-600 break-words">
                      {value}
                    </a>
                  ) : (
                    <p className="font-semibold text-slate-900">{value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <iframe
            title="ផែនទី"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3908.855540542754!2d104.88799717481716!3d11.562211988638346!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x310951adb4d4041d%3A0x8a90e729f62ad800!2sETEC%20Center!5e0!3m2!1sen!2skh!4v1788199899899!5m2!1sen!2skh"
            className="w-full h-72 border-0 border-t border-slate-200"
            loading="lazy"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </div>
    </div>
  );
};

export default Contact;
