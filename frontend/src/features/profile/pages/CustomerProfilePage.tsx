
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  MapPin,
  Plus,
  Trash2,
  Pencil,
  Save,
  X,
  Package,
} from "lucide-react";

import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";

interface CustomerProfile {
  name: string;
  email: string;
  phone: string;
}

interface Address {
  id: number;
  label: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

const defaultProfile: CustomerProfile = {
  name: "",
  email: "",
  phone: "",
};

const emptyAddress = {
  label: "Home",
  fullName: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

function readProfile(): CustomerProfile {
  try {
    const saved = localStorage.getItem("customer-profile");
    return saved
      ? { ...defaultProfile, ...JSON.parse(saved) }
      : defaultProfile;
  } catch {
    return defaultProfile;
  }
}

function addressKey(item: Address): string {
  return [
    item.label,
    item.fullName,
    item.phone,
    item.address,
    item.city,
    item.state,
    item.pincode,
  ]
    .map((value) => String(value || "").trim().toLowerCase())
    .join("|");
}

function readAddresses(): Address[] {
  try {
    const saved = localStorage.getItem("customer-addresses");
    if (!saved) return [];

    const parsed: Address[] = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    const uniqueAddresses = new Map<string, Address>();

    parsed.forEach((item) => {
      if (item && typeof item === "object") {
        const key = addressKey(item);
        if (!uniqueAddresses.has(key)) {
          uniqueAddresses.set(key, item);
        }
      }
    });

    const cleaned = Array.from(uniqueAddresses.values());
    localStorage.setItem("customer-addresses", JSON.stringify(cleaned));

    return cleaned;
  } catch {
    return [];
  }
}

export default function CustomerProfilePage() {
  const [profile, setProfile] = useState<CustomerProfile>(readProfile);
  const [addresses, setAddresses] = useState<Address[]>(readAddresses);

  const [editingProfile, setEditingProfile] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [addressForm, setAddressForm] = useState(emptyAddress);

  const updateProfileField = (
    field: keyof CustomerProfile,
    value: string
  ) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const saveProfile = () => {
    setError("");
    setMessage("");

    if (!profile.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(profile.phone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    const updatedProfile = {
      name: profile.name.trim(),
      email: profile.email.trim(),
      phone: profile.phone,
    };

    localStorage.setItem(
      "customer-profile",
      JSON.stringify(updatedProfile)
    );

    setProfile(updatedProfile);
    setEditingProfile(false);
    setMessage("Profile updated successfully.");
  };

  const cancelProfileEdit = () => {
    setProfile(readProfile());
    setEditingProfile(false);
    setError("");
    setMessage("");
  };

  const saveAddress = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!/^[6-9]\d{9}$/.test(addressForm.phone)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(addressForm.pincode)) {
      setError("Enter a valid 6-digit PIN code.");
      return;
    }

    const newAddress: Address = {
      ...addressForm,
      fullName: addressForm.fullName.trim(),
      address: addressForm.address.trim(),
      city: addressForm.city.trim(),
      state: addressForm.state.trim(),
      id: Date.now(),
    };

    const duplicateExists = addresses.some(
      (item) => addressKey(item) === addressKey(newAddress)
    );

    if (duplicateExists) {
      setError("This address is already saved.");
      return;
    }

    const updated = [...addresses, newAddress];

    setAddresses(updated);
    localStorage.setItem(
      "customer-addresses",
      JSON.stringify(updated)
    );

    // Populate basic profile details only if they are currently empty.
    const updatedProfile = {
      name: profile.name || newAddress.fullName,
      email: profile.email,
      phone: profile.phone || newAddress.phone,
    };

    if (
      updatedProfile.name !== profile.name ||
      updatedProfile.phone !== profile.phone
    ) {
      setProfile(updatedProfile);
      localStorage.setItem(
        "customer-profile",
        JSON.stringify(updatedProfile)
      );
    }

    setAddressForm(emptyAddress);
    setShowAddressForm(false);
    setMessage("Address saved successfully.");
  };

  const deleteAddress = (id: number) => {
    const updated = addresses.filter((item) => item.id !== id);

    setAddresses(updated);
    localStorage.setItem(
      "customer-addresses",
      JSON.stringify(updated)
    );

    setMessage("Address deleted successfully.");
    setError("");
  };

  return (
    <div className="account-page">
      <Navbar />

      <main className="account-container">
        <div className="account-heading">
          <span className="section-eyebrow">YOUR ACCOUNT</span>
          <h1>My Profile</h1>
          <p>
            Manage your personal information and delivery addresses.
          </p>
        </div>

        {message && (
          <div className="account-success-message" role="status">
            {message}
          </div>
        )}

        {error && (
          <div className="account-error-message" role="alert">
            {error}
          </div>
        )}

        <div className="account-layout">
          <aside className="account-sidebar">
            <div className="account-avatar">
              <UserRound size={35} />
            </div>

            <h3>{profile.name || "Customer"}</h3>
            <p>{profile.email || "Your account"}</p>

            <div className="account-menu">
              <a href="#profile" className="account-menu-active">
                <UserRound size={17} />
                Personal Information
              </a>

              <a href="#addresses">
                <MapPin size={17} />
                Saved Addresses
              </a>

              <Link to="/orders">
                <Package size={17} />
                My Orders
              </Link>
            </div>
          </aside>

          <div className="account-main">
            <section className="account-card" id="profile">
              <div className="account-card-heading">
                <div>
                  <h2>Personal Information</h2>
                  <p>Manage your basic account details.</p>
                </div>

                {!editingProfile ? (
                  <button
                    type="button"
                    className="account-edit-btn"
                    onClick={() => {
                      setEditingProfile(true);
                      setMessage("");
                      setError("");
                    }}
                  >
                    <Pencil size={16} /> Edit
                  </button>
                ) : (
                  <button
                    type="button"
                    className="account-cancel-btn"
                    onClick={cancelProfileEdit}
                  >
                    <X size={16} /> Cancel
                  </button>
                )}
              </div>

              <div className="profile-fields">
                <label>
                  Full Name
                  <input
                    value={profile.name}
                    disabled={!editingProfile}
                    onChange={(e) =>
                      updateProfileField("name", e.target.value)
                    }
                    placeholder="Your full name"
                  />
                </label>

                <label>
                  Email Address
                  <input
                    type="email"
                    value={profile.email}
                    disabled={!editingProfile}
                    onChange={(e) =>
                      updateProfileField("email", e.target.value)
                    }
                    placeholder="Your email address"
                  />
                </label>

                <label>
                  Mobile Number
                  <input
                    type="tel"
                    value={profile.phone}
                    disabled={!editingProfile}
                    onChange={(e) =>
                      updateProfileField(
                        "phone",
                        e.target.value.replace(/\D/g, "").slice(0, 10)
                      )
                    }
                    placeholder="10-digit mobile number"
                  />
                </label>
              </div>

              {editingProfile && (
                <button
                  type="button"
                  className="account-save-btn"
                  onClick={saveProfile}
                >
                  <Save size={16} /> Save Changes
                </button>
              )}
            </section>

            <section className="account-card" id="addresses">
              <div className="account-card-heading">
                <div>
                  <h2>Saved Addresses</h2>
                  <p>Manage your delivery locations.</p>
                </div>

                <button
                  type="button"
                  className="account-add-btn"
                  onClick={() => {
                    setShowAddressForm((previous) => !previous);
                    setMessage("");
                    setError("");
                  }}
                >
                  {showAddressForm ? (
                    <X size={16} />
                  ) : (
                    <Plus size={16} />
                  )}
                  {showAddressForm ? "Close" : "Add Address"}
                </button>
              </div>

              {showAddressForm && (
                <form className="address-form" onSubmit={saveAddress}>
                  <label>
                    Address Type
                    <select
                      value={addressForm.label}
                      onChange={(e) =>
                        setAddressForm({
                          ...addressForm,
                          label: e.target.value,
                        })
                      }
                    >
                      <option>Home</option>
                      <option>Work</option>
                      <option>Other</option>
                    </select>
                  </label>

                  <label>
                    Full Name
                    <input
                      required
                      value={addressForm.fullName}
                      onChange={(e) =>
                        setAddressForm({
                          ...addressForm,
                          fullName: e.target.value,
                        })
                      }
                    />
                  </label>

                  <label>
                    Mobile Number
                    <input
                      required
                      inputMode="numeric"
                      value={addressForm.phone}
                      onChange={(e) =>
                        setAddressForm({
                          ...addressForm,
                          phone: e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 10),
                        })
                      }
                    />
                  </label>

                  <label>
                    House No. / Street Address
                    <textarea
                      required
                      rows={3}
                      value={addressForm.address}
                      onChange={(e) =>
                        setAddressForm({
                          ...addressForm,
                          address: e.target.value,
                        })
                      }
                    />
                  </label>

                  <div className="address-form-grid">
                    <label>
                      City
                      <input
                        required
                        value={addressForm.city}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            city: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      State
                      <input
                        required
                        value={addressForm.state}
                        onChange={(e) =>
                          setAddressForm({
                            ...addressForm,
                            state: e.target.value,
                          })
                        }
                      />
                    </label>
                  </div>

                  <label>
                    PIN Code
                    <input
                      required
                      inputMode="numeric"
                      value={addressForm.pincode}
                      onChange={(e) =>
                        setAddressForm({
                          ...addressForm,
                          pincode: e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 6),
                        })
                      }
                    />
                  </label>

                  <button type="submit" className="account-save-btn">
                    <Save size={16} /> Save Address
                  </button>
                </form>
              )}

              {addresses.length === 0 && !showAddressForm ? (
                <div className="no-addresses">
                  <MapPin size={35} />
                  <h3>No saved addresses</h3>
                  <p>
                    Add an address for a quicker checkout experience.
                  </p>
                </div>
              ) : (
                <div className="saved-address-grid">
                  {addresses.map((item) => (
                    <article
                      className="saved-address-card"
                      key={item.id}
                    >
                      <div className="saved-address-heading">
                        <span>{item.label}</span>

                        <button
                          type="button"
                          aria-label={`Delete ${item.label} address`}
                          onClick={() => deleteAddress(item.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                      <strong>{item.fullName}</strong>
                      <p>{item.phone}</p>
                      <p>{item.address}</p>
                      <p>
                        {item.city}, {item.state} - {item.pincode}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
