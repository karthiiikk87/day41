import { useEffect, useState, useCallback, useMemo } from "react";

function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");

  const API = "https://jsonplaceholder.typicode.com/users";

  // Fetch function (used by refresh + effect)
  const fetchUsers = useCallback(async (signal) => {
    setLoading(true);

    try {
      const res = await fetch(API, { signal });
      const data = await res.json();

      // simulate filtering from backend
      const filtered = data.filter((u) =>
        u.name.toLowerCase().includes(filter.toLowerCase())
      );

      setUsers(filtered);
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Fetch error:", err);
      }
    } finally {
      setLoading(false);
    }
  }, [filter]);

  // 1 & 4: Fetch on mount + refetch when filter changes
  useEffect(() => {
    const controller = new AbortController();

    fetchUsers(controller.signal);

    // 5: Cleanup (abort fetch)
    return () => {
      controller.abort();
      console.log("Cleanup: fetch aborted");
    };
  }, [fetchUsers]);

  // 2: Memoized refresh button handler
  const handleRefresh = useCallback(() => {
    const controller = new AbortController();
    fetchUsers(controller.signal);
  }, [fetchUsers]);

  // 3: Expensive derived computation
  const avgNameLength = useMemo(() => {
    console.log("Calculating expensive value...");

    if (users.length === 0) return 0;

    const total = users.reduce((acc, user) => acc + user.name.length, 0);

    return (total / users.length).toFixed(2);
  }, [users]);

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h1>Day 41 - useEffect & Performance Hooks</h1>

      {/* Filter Input */}
      <input
        type="text"
        placeholder="Filter users by name..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        style={{
          padding: "8px",
          width: "250px",
          marginRight: "10px",
        }}
      />

      {/* Refresh Button */}
      <button onClick={handleRefresh} style={{ padding: "8px 12px" }}>
        Refresh
      </button>

      {/* Derived Value */}
      <p style={{ marginTop: "10px" }}>
        Average Name Length: <b>{avgNameLength}</b>
      </p>

      {/* Loading */}
      {loading && <p>Loading users...</p>}

      {/* User List */}
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {user.name} ({user.email})
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;