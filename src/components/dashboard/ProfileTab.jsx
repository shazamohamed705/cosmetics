import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useLang } from "../../context/LanguageContext";
import { fetchProfile } from "../../services/profile";
import { Pencil } from "lucide-react";

const T = {
  en: {
    heading: "Personal Information",
    firstName: "First Name", lastName: "Last Name",
    email: "Email", phone: "Phone",
    edit: "Edit",
  },
  ar: {
    heading: "المعلومات الشخصية",
    firstName: "الاسم الأول", lastName: "اسم العائلة",
    email: "البريد الإلكتروني", phone: "الهاتف",
    edit: "تعديل",
  },
};

export default function ProfileTab() {
  const { user } = useAuth();
  const { lang } = useLang();
  const tr = T[lang] ?? T.ar;

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile()
      .then((data) => {
        setForm({
          first_name: data.first_name ?? user?.first_name ?? "",
          last_name:  data.last_name  ?? user?.last_name  ?? "",
          email:      data.email      ?? user?.email      ?? "",
          phone:      data.phone      ?? user?.phone      ?? "",
        });
      })
      .catch(() => {
        setForm({
          first_name: user?.first_name ?? "",
          last_name:  user?.last_name  ?? "",
          email:      user?.email      ?? "",
          phone:      user?.phone      ?? "",
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-8 h-8 border-4 border-brand-300 border-t-brand rounded-full animate-spin" />
      </div>
    );
  }

  const fields = [
    { key: "first_name", label: tr.firstName },
    { key: "last_name",  label: tr.lastName  },
    { key: "email",      label: tr.email     },
    { key: "phone",      label: tr.phone     },
  ];

  return (
    <div className="max-w-xl">
      <h2 className="font-serif text-2xl font-semibold text-gray-900 mb-6">{tr.heading}</h2>

      {/* Avatar */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-full bg-brand-100 flex items-center justify-center text-brand text-2xl font-bold select-none">
          {form.first_name?.[0]?.toUpperCase() ?? "U"}
        </div>
        <div>
          <p className="font-medium text-gray-900">{form.first_name} {form.last_name}</p>
          <p className="text-sm text-gray-400">{form.email}</p>
        </div>
      </div>

      {/* Read-only fields */}
      <div className="space-y-5">
        {fields.map(({ key, label }) => (
          <div key={key}>
            <p className="text-xs font-medium text-gray-400 mb-1">{label}</p>
            <div className="flex items-center justify-between gap-3 border border-gray-200 rounded-xl px-4 py-2.5 bg-gray-50">
              <span className="text-sm text-gray-800 break-all">
                {form[key] || <span className="text-gray-400 italic">—</span>}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
