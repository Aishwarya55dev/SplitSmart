
import { useEffect, useState } from "react";
import "./App.css";
import {
    getGroups,
    createGroup,
    createExpense,
    getGroupExpenses,
    getGroupBalances,
    createSettlement,
    markSettlementCompleted,
    loginUser,
    registerUser
} from "./services/api";
function App() {
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [authView, setAuthView] = useState("home");
const [authMode, setAuthMode] = useState("register");
const [authName, setAuthName] = useState("");
const [authEmail, setAuthEmail] = useState("");
const [authPassword, setAuthPassword] = useState("");
const [authError, setAuthError] = useState("");
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [expenses, setExpenses] = useState([]);
    const [showExpenseForm, setShowExpenseForm] = useState(false);
    const [balances, setBalances] = useState([]);
    const [settlements, setSettlements] = useState([]);
    const [expenseDescription, setExpenseDescription] = useState("");
    const [expenseAmount, setExpenseAmount] = useState("");
    const [paidBy, setPaidBy] = useState("");
    const [splitType, setSplitType] = useState("equal");
    const [selectedMembers, setSelectedMembers] = useState([]);
    const [customShares, setCustomShares] = useState({});
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [groupName, setGroupName] = useState("");
    const [members, setMembers] = useState([
        { name: "", phone: "", upiId: "" }
    ]);
    const handleAuth = async () => {
    setAuthError("");

    try {
        if (authMode === "register") {
            await registerUser({
                name: authName,
                email: authEmail,
                password: authPassword
            });
        } else {
            await loginUser({
                email: authEmail,
                password: authPassword
            });
        }

        setToken(localStorage.getItem("token"));
    } catch (error) {
        setAuthError(error.message);
    }
};

const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setGroups([]);
    setSelectedGroup(null);
};
    const handleMemberChange = (index, field, value) => {
        const updatedMembers = [...members];
        updatedMembers[index][field] = value;
        setMembers(updatedMembers);
    };

    const addMember = () => {
        setMembers([
            ...members,
            { name: "", phone: "", upiId: "" }
        ]);
    };

    const removeMember = (index) => {
        const updatedMembers = members.filter(
            (_, i) => i !== index
        );
        setMembers(updatedMembers);
    };

    const handleCreateGroup = async () => {
        if (!groupName.trim()) {
            alert("Please enter a group name.");
            return;
        }

        const isValid = members.every(
            (member) =>
                member.name.trim() &&
                member.phone.trim() &&
                member.upiId.trim()
        );

        if (!isValid) {
            alert("Please fill in all member details.");
            return;
        }

        try {
            const data = await createGroup({
                name: groupName,
                members: members
            });

            setGroups([...groups, data.group]);
            setGroupName("");
            setMembers([{ name: "", phone: "", upiId: "" }]);
            setShowForm(false);

            alert("Group created successfully!");
        } catch (error) {
            alert(error.message);
        }
    };
    const handleCreateExpense = async () => {
    if (!expenseDescription.trim() || !expenseAmount || Number(expenseAmount) <= 0) {
        alert("Please enter a valid description and amount.");
        return;
    }

    if (!paidBy || selectedMembers.length === 0) {
        alert("Please select a payer and at least one participant.");
        return;
    }

    let participants = [];

    if (splitType === "equal") {
        participants = selectedMembers.map((memberId) => ({
            memberId
        }));
    } else {
        participants = selectedMembers.map((memberId) => ({
            memberId,
            share: Number(customShares[memberId] || 0)
        }));

        const totalShare = participants.reduce(
            (total, participant) => total + participant.share,
            0
        );

        if (Math.round(totalShare * 100) !== Math.round(Number(expenseAmount) * 100)) {
            alert("Custom shares must add up to the total expense amount.");
            return;
        }
    }

    try {
        await createExpense({
            groupId: selectedGroup._id,
            description: expenseDescription,
            amount: Number(expenseAmount),
            paidBy,
            splitType,
            participants
        });

        const data = await getGroupExpenses(selectedGroup._id);
        setExpenses(data.expenses || []);

        setExpenseDescription("");
        setExpenseAmount("");
        setPaidBy(selectedGroup.members[0]._id);
        setSplitType("equal");
        setSelectedMembers(selectedGroup.members.map((member) => member._id));
        setCustomShares({});
        setShowExpenseForm(false);

        alert("Expense added successfully!");
    } catch (error) {
        alert(error.message);
    }
};
const handlePayViaUPI = (settlement) => {
    const recipient = selectedGroup.members.find(
        (member) => member._id === settlement.to.memberId
    );

    if (!recipient || !recipient.upiId) {
        alert("Recipient UPI ID is not available.");
        return;
    }

    const upiLink = `upi://pay?pa=${encodeURIComponent(recipient.upiId)}&pn=${encodeURIComponent(recipient.name)}&am=${Number(settlement.amount).toFixed(2)}&cu=INR&tn=${encodeURIComponent(selectedGroup.name + " settlement")}`;

    window.location.href = upiLink;
};
const handleSettleUp = async (settlement) => {

    const confirmed = window.confirm(
        `Have you actually paid ₹${Number(settlement.amount).toFixed(2)} to ${settlement.to.name} using your UPI app?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const result = await createSettlement({
            groupId: selectedGroup._id,
            from: settlement.from.memberId,
            to: settlement.to.memberId,
            amount: settlement.amount
        });

        await markSettlementCompleted(
            result.settlement._id
        );

        const data = await getGroupBalances(selectedGroup._id);

        setBalances(data.balances || []);
        setSettlements(data.settlements || []);

        alert("Settlement marked as completed!");

    } catch (error) {
        alert(error.message);
    }
};

    useEffect(() => {
    const fetchGroups = async () => {
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const data = await getGroups();
            setGroups(data.groups || []);
        } catch (error) {
            setError("Unable to load groups. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    fetchGroups();
}, [token]);
    useEffect(() => {
    const fetchExpenses = async () => {
        if (!selectedGroup) {
            setExpenses([]);
            return;
        }

        try {
            const data = await getGroupExpenses(selectedGroup._id);
            setExpenses(data.expenses || []);
        } catch (error) {
            console.error("Error loading expenses:", error);
        }
    };

    fetchExpenses();
}, [selectedGroup]);
useEffect(() => {
    const fetchBalances = async () => {
        if (!selectedGroup) {
            setBalances([]);
            setSettlements([]);
            return;
        }

        try {
            const data = await getGroupBalances(selectedGroup._id);

            setBalances(data.balances || []);
            setSettlements(data.settlements || []);
        } catch (error) {
            console.error("Error loading balances:", error);
        }
    };

    fetchBalances();
}, [selectedGroup, expenses]);
if (!token) {
    return (
        <div className="auth-container">

            {authView === "home" ? (
                <div className="home-card">
                    <h1 className="home-logo">SplitSmart</h1>

                    <h2>Split expenses. Stay friends.</h2>

                    <p>
                        Manage shared expenses, track group balances
                        and settle up easily with your friends.
                    </p>

                    <div className="home-features">
                        <div className="feature-card">
                            <h3>👥 Create Groups</h3>
                            <p>Organize expenses with friends and family.</p>
                        </div>

                        <div className="feature-card">
                            <h3>💰 Track Expenses</h3>
                            <p>Split bills equally or customize shares.</p>
                        </div>

                        <div className="feature-card">
                            <h3>📊 Track Balances</h3>
                            <p>Know who owes whom at any time.</p>
                        </div>

                        <div className="feature-card">
                            <h3>📱 Easy Settlements</h3>
                            <p>Settle payments conveniently using UPI.</p>
                        </div>
                    </div>

                    <div className="home-actions">
                        <button
                            className="primary-btn"
                            onClick={() => {
                                setAuthMode("login");
                                setAuthView("login");
                            }}
                        >
                            Login
                        </button>

                        <button
                            className="text-btn"
                            onClick={() => {
                                setAuthMode("register");
                                setAuthView("register");
                            }}
                        >
                            Create Account
                        </button>
                    </div>
                </div>
            ) : (
                <div className="auth-card">

                    <button
                        className="text-btn"
                        onClick={() => setAuthView("home")}
                    >
                        ← Back to Home
                    </button>

                    <h1>SplitSmart</h1>

                    <h2>
                        {authMode === "register"
                            ? "Create your account"
                            : "Welcome back"}
                    </h2>

                    {authMode === "register" && (
                        <input
                            type="text"
                            placeholder="Full Name"
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                        />
                    )}

                    <input
                        type="email"
                        placeholder="Email Address"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                    />

                    {authError && (
                        <p className="error-message">{authError}</p>
                    )}

                    <button className="primary-btn" onClick={handleAuth}>
                        {authMode === "register" ? "Register" : "Login"}
                    </button>

                    <p>
                        {authMode === "register"
                            ? "Already have an account?"
                            : "Don't have an account?"}

                        <button
                            className="text-btn"
                            onClick={() => {
                                setAuthMode(
                                    authMode === "register" ? "login" : "register"
                                );
                                setAuthError("");
                            }}
                        >
                            {authMode === "register" ? "Login" : "Register"}
                        </button>
                    </p>
                </div>
            )}
        </div>
    );
}
    return (
        <div className="app">
            <aside className="sidebar">
                <h2 className="logo">SplitSmart</h2>

                <nav>
                    <a className="active" href="#">Dashboard</a>
                    <a href="#">My Groups</a>
                    <a href="#">Expenses</a>
                    <a href="#">Settlements</a>
                    <a href="#">Notifications</a>
                </nav>
            </aside>

            <main className="main-content">
                <header className="topbar">
                    <div>
                        <h1>Dashboard</h1>
                        <p>Manage your shared expenses in one place.</p>
                    </div>

                   <div className="header-actions">
    <button
        className="text-btn"
        onClick={handleLogout}
    >
        Logout
    </button>

    <button
        className="primary-btn"
        onClick={() => setShowForm(true)}
    >
        + Create Group
    </button>
</div>
                </header>

                <section className="summary-cards">
                    <div className="summary-card">
                        <p>Total Groups</p>
                        <h2>{groups.length}</h2>
                    </div>

                    <div className="summary-card">
                        <p>You Owe</p>
                        <h2 className="owe">₹0.00</h2>
                    </div>

                    <div className="summary-card">
                        <p>You Are Owed</p>
                        <h2 className="owed">₹0.00</h2>
                    </div>
                </section>

                {/* Create Group Form */}
                {showForm && (
                    <div className="empty-state">
                        <h2>Create a New Group</h2>

                        <div className="form-group">
                            <label>Group Name</label>
                            <input
                                type="text"
                                placeholder="Enter group name"
                                value={groupName}
                                onChange={(e) => setGroupName(e.target.value)}
                            />
                        </div>

                        <h3>Group Members</h3>

                        {members.map((member, index) => (
                            <div className="member-form" key={index}>
                                <h4>Member {index + 1}</h4>

                                <input
                                    type="text"
                                    placeholder="Member name"
                                    value={member.name}
                                    onChange={(e) =>
                                        handleMemberChange(index, "name", e.target.value)
                                    }
                                />

                                <input
                                    type="tel"
                                    placeholder="Phone number"
                                    value={member.phone}
                                    onChange={(e) =>
                                        handleMemberChange(index, "phone", e.target.value)
                                    }
                                />

                                <input
                                    type="text"
                                    placeholder="UPI ID"
                                    value={member.upiId}
                                    onChange={(e) =>
                                        handleMemberChange(index, "upiId", e.target.value)
                                    }
                                />

                                {members.length > 1 && (
                                    <button
                                        className="text-btn"
                                        onClick={() => removeMember(index)}
                                    >
                                        Remove Member
                                    </button>
                                )}
                            </div>
                        ))}

                        <button className="text-btn" onClick={addMember}>
                            + Add Member
                        </button>

                        <div className="form-actions">
                            <button
                                className="text-btn"
                                onClick={() => setShowForm(false)}
                            >
                                Cancel
                            </button>

                            <button
                                className="primary-btn"
                                onClick={handleCreateGroup}
                            >
                                Create Group
                            </button>
                        </div>
                    </div>
                )}

                {/* Selected Group Details */}
                {selectedGroup && (
                    <section className="content-section">
                        <button
                            className="text-btn"
                            onClick={() => setSelectedGroup(null)}
                        >
                            ← Back to Groups
                        </button>

                        <h2>{selectedGroup.name}</h2>
                        <p>{selectedGroup.members.length} Members</p>
                        <div className="form-actions">
    <button
        className="primary-btn"
        
        onClick={() => {
    setSelectedMembers(selectedGroup.members.map((member) => member._id));
    setPaidBy(selectedGroup.members[0]._id);
    setShowExpenseForm(true);
}}
    >
        + Add Expense
    </button>
</div>
{showExpenseForm && (
    <div className="empty-state">
        <h3>Add New Expense</h3>

        <div className="form-group">
            <label>Expense Description</label>
            <input
                type="text"
                placeholder="e.g. Dinner, Shopping"
                value={expenseDescription}
                onChange={(e) => setExpenseDescription(e.target.value)}
            />
        </div>

        <div className="form-group">
            <label>Amount (₹)</label>
            <input
                type="number"
                placeholder="Enter amount"
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
            />
        </div>

        <div className="form-group">
            <label>Paid By</label>
            <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
                {selectedGroup.members.map((member) => (
                    <option key={member._id} value={member._id}>
                        {member.name}
                    </option>
                ))}
            </select>
        </div>

        <div className="form-group">
            <label>Split Type</label>
            <select value={splitType} onChange={(e) => setSplitType(e.target.value)}>
                <option value="equal">Split Equally</option>
                <option value="custom">Custom Split</option>
            </select>
        </div>
        <div className="form-group">
    <label>Split Between</label>

    {selectedGroup.members.map((member) => (
        <div key={member._id}>
            <label>
                <input
                    type="checkbox"
                    checked={selectedMembers.includes(member._id)}
                    onChange={(e) => {
                        if (e.target.checked) {
                            setSelectedMembers([...selectedMembers, member._id]);
                        } else {
                            setSelectedMembers(
                                selectedMembers.filter((id) => id !== member._id)
                            );
                        }
                    }}
                />
                {member.name}
            </label>
        </div>
    ))}
</div>
{splitType === "custom" && (
    <div className="form-group">
        <label>Enter Each Member's Share (₹)</label>

        {selectedGroup.members
            .filter((member) => selectedMembers.includes(member._id))
            .map((member) => (
                <div key={member._id}>
                    <label>{member.name}</label>
                    <input
                        type="number"
                        placeholder="Enter amount"
                        value={customShares[member._id] || ""}
                        onChange={(e) =>
                            setCustomShares({
                                ...customShares,
                                [member._id]: e.target.value
                            })
                        }
                    />
                </div>
            ))}
    </div>
)}
<div className="form-actions">
    <button
        className="text-btn"
        onClick={() => setShowExpenseForm(false)}
    >
        Cancel
    </button>

    <button
        className="primary-btn"
        onClick={handleCreateExpense}
    >
        Save Expense
    </button>
</div>
    </div>
)}
                        <h3>Group Members</h3>

                        <div className="summary-cards">
                            {selectedGroup.members.map((member) => (
                                <div className="summary-card" key={member._id}>
                                    <h3>{member.name}</h3>
                                    <p>Phone: {member.phone}</p>
                                    <p>UPI ID: {member.upiId}</p>
                                </div>
                            ))}
                        </div>
                        <h3>Group Expenses</h3>

{expenses.length === 0 ? (
    <div className="empty-state">
        <p>No expenses added yet.</p>
    </div>
) : (
    <div className="summary-cards">
        {expenses.map((expense) => {
            const payer = selectedGroup.members.find(
                (member) => member._id === expense.paidBy
            );

            return (
                <div className="summary-card" key={expense._id}>
                    <h3>{expense.description}</h3>
                    <h2>₹{Number(expense.amount).toFixed(2)}</h2>
                    <p>Paid by: {payer ? payer.name : "Unknown"}</p>
                    <p>
                        Split: {expense.splitType === "equal" ? "Equally" : "Custom"}
                    </p>
                    <p>
                        Participants: {expense.participants.length}
                    </p>
                </div>
            );
        })}
    </div>
)}
<h3>Group Balances</h3>

{balances.length === 0 ? (
    <div className="empty-state">
        <p>No balance information available.</p>
    </div>
) : (
    <div className="summary-cards">
        {balances.map((member) => (
            <div className="summary-card" key={member.memberId}>
                <h3>{member.name}</h3>
                <h2 className={member.balance >= 0 ? "owed" : "owe"}>
                    {member.balance >= 0 ? "+" : "-"}₹
                    {Math.abs(member.balance).toFixed(2)}
                </h2>
                <p>
                    {member.balance > 0
                        ? "Should receive"
                        : member.balance < 0
                        ? "Needs to pay"
                        : "Settled"}
                </p>
            </div>
        ))}
    </div>
)}
<h3>Suggested Settlements</h3>

{settlements.length === 0 ? (
    <div className="empty-state">
        <p>Everyone is settled up!</p>
    </div>
) : (
    <div className="summary-cards">
        {settlements.map((settlement, index) => (
            <div className="summary-card" key={index}>
                <h3>{settlement.from.name} → {settlement.to.name}</h3>
                <h2>₹{Number(settlement.amount).toFixed(2)}</h2>
                <p>
                    {settlement.from.name} should pay {settlement.to.name}
                </p>
                <button
    className="primary-btn"
    onClick={() => handlePayViaUPI(settlement)}
>
    Pay via UPI
</button>

<button
    className="text-btn"
    onClick={() => handleSettleUp(settlement)}
>
    Confirm Payment Completed
</button>
            </div>
        ))}
    </div>
)}
                    </section>
                )}

                {/* My Groups */}
                {!selectedGroup && (
                    <section className="content-section">
                        <div className="section-heading">
                            <h2>My Groups</h2>
                            <button className="text-btn">View All</button>
                        </div>

                        {loading ? (
                            <p>Loading groups...</p>
                        ) : error ? (
                            <p>{error}</p>
                        ) : groups.length === 0 ? (
                            <div className="empty-state">
                                <h3>No groups yet</h3>
                                <p>Create a group to start splitting expenses.</p>
                                <button
                                    className="primary-btn"
                                    onClick={() => setShowForm(true)}
                                >
                                    Create Your First Group
                                </button>
                            </div>
                        ) : (
                            <div className="summary-cards">
                                {groups.map((group) => (
                                    <div
                                        className="summary-card group-card"
                                        key={group._id}
                                        onClick={() => setSelectedGroup(group)}
                                    >
                                        <h3>{group.name}</h3>
                                        <p>{group.members.length} members</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}
            </main>
        </div>
    );
}

export default App;
