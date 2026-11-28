import { useContext } from "react";
import { AuthContext } from "../context/AuthContext.js";
import { loginUser } from "../services/authService";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";
import AuthLayout from "../components/AuthLayout";
import Card from "../components/Card";
import Input from "../components/Input";
import Button from "../components/Button";

function Login() {

  const navigate = useNavigate();

  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      const response = await loginUser(formData);
      toast.success("Login successful!");

      localStorage.setItem("token", response.data.data.token);
      login(response.data.data.user);

      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }

  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (

    <AuthLayout>

      <Card className="auth-card">
        <h2 className="auth-card-title">
          Welcome Back
        </h2>
        <p className="auth-card-description">
          Login to continue to BookSphere
        </p>
        <form onSubmit={handleLogin} className="auth-form">

          <Input
            label="Email"
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
            autoComplete="username"
          />

          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
            autoComplete="current-password"
          />

          <Button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? "Signing in…" : "Login"}
          </Button>

        </form>

        <p className="auth-switch">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/register")}
            className="auth-link"
          >
            Register
          </button>
        </p>

      </Card>

    </AuthLayout>

  );
}

export default Login;
