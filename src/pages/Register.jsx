import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import AuthLayout from "../components/AuthLayout";
import Card from "../components/Card";
import Input from "../components/Input";
import Button from "../components/Button";
import { toast } from "react-toastify";

function Register() {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      await registerUser(formData);

      toast.success("Registration successful!");

      navigate("/login");

    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (

    <AuthLayout>

    <Card className="auth-card">

      <h2 className="auth-card-title">
        Create Account
      </h2>

      <p className="auth-card-description">
        Join BookSphere today.
      </p>

      <form onSubmit={handleSubmit} className="auth-form">

        <Input
          label="Name"
          type="text"
          name="name"
          placeholder="Enter your name"
          value={formData.name}
          onChange={handleChange}
          required
          minLength={3}
          maxLength={50}
        />

        <Input
          label="Email"
          type="email"
          name="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <Input
          label="Password"
          type="password"
          name="password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          required
          minLength={6}
          maxLength={30}
          autoComplete="new-password"
        />

        <Button type="submit" className="auth-submit" disabled={submitting}>
          {submitting ? "Creating account…" : "Register"}
        </Button>

      </form>

      <p className="auth-switch">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => navigate("/login")}
          className="auth-link"
        >
          Login
        </button>
      </p>

    </Card>

  </AuthLayout>

  )
}

export default Register;
