import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const validate = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = "សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែល";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវទេ";
    }

    if (!password) {
      newErrors.password = "សូមបញ្ចូលពាក្យសម្ងាត់";
    } else if (password.length < 6) {
      newErrors.password = "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងហោចណាស់ ៦ តួអក្សរ";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      const role = result.user?.role;
      if (role === "admin") navigate("/admin");
      else if (role === "employer") navigate("/employer");
      else navigate(location.state?.from || "/jobs", { replace: true });
    }
  };

  return (
    <div className="flex justify-center">
      <Card className="w-full max-w-md rounded-3xl shadow-xl [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)]">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">សូមស្វាគមន៍មកវិញ!</CardTitle>
          <CardDescription>ចូលប្រើប្រាស់ដើម្បីបន្តការស្វែងរកការងាររបស់អ្នក</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">អ៊ីមែល</Label>
              <Input
                id="email"
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(errors.email)}
                placeholder="you@example.com"
                className="h-12 px-4"
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">ពាក្យសម្ងាត់</Label>
                <Link to="/forgot-password" className="text-sm font-semibold text-primary hover:underline">
                  ភ្លេចពាក្យសម្ងាត់?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(errors.password)}
                  className="h-12 pl-4 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "លាក់ពាក្យសម្ងាត់" : "បង្ហាញពាក្យសម្ងាត់"}
                  className="absolute inset-y-0 right-0 px-4 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
            </div>

            <Button type="submit" size="xl" disabled={loading} className="w-full h-12 text-base">
              {loading && <Loader2 className="animate-spin" />}
              ចូលប្រើប្រាស់
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            មិនទាន់មានគណនីមែនទេ?{" "}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              បង្កើតគណនីឥឡូវនេះ
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
