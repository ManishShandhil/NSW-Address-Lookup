import React, { useState } from "react";
import { fetchAddressData } from "./api";
import { type AddressResponse } from "./types";

const App = () => {
  const [address, setAddress] = useState<string>("");
  const [data, setData] = useState<AddressResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const handleSearch = async (): Promise<void> => {
    setError("");
    setData(null);

    if (!address.trim()) {
      setError("Please enter an address.");
      return;
    }

    try {
      setLoading(true);
      const result = await fetchAddressData(address.trim());
      setData(result);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h2>NSW Address Lookup</h2>

      {/* Input */}
      <div className="input-group">
        <input
          type="text"
          placeholder="Enter address"
          value={address}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setAddress(e.target.value)
          }
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) =>
            e.key === "Enter" && handleSearch()
          }
        />

        <button onClick={handleSearch} disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {/* Default message */}
      {!loading && !data && !error && (
        <p className="info">Enter an address to begin</p>
      )}

      {/* Error */}
      {error && <p className="error">{error}</p>}

      {/* Result */}
      {data && (
        <div className="result">
          <h3>Result</h3>

          <div className="row">
            <span>Latitude:</span>
            <span>{data.location.latitude}</span>
          </div>

          <div className="row">
            <span>Longitude:</span>
            <span>{data.location.longitude}</span>
          </div>

          <div className="row">
            <span>Suburb:</span>
            <span>{data.suburb ?? "N/A"}</span>
          </div>

          <div className="row">
            <span>State Electoral District:</span>
            <span>{data.stateElectoralDistrict ?? "N/A"}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;