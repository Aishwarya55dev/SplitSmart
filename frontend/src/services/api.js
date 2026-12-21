
const API_BASE_URL = import.meta.env.VITE_API_URL ||"http://localhost:5000/api";
const getAuthHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
});

export const getGroups = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/groups`, {
    headers: getAuthHeaders()
});
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to fetch groups");
        }

        return data;
    } catch (error) {
        console.error("Error fetching groups:", error);
        throw error;
    }
};
export const createGroup = async (groupData) => {
    try {
        const response = await fetch(`${API_BASE_URL}/groups`, {
            method: "POST",
            headers: {
    "Content-Type": "application/json",
    ...getAuthHeaders()
},
            body: JSON.stringify(groupData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to create group");
        }

        return data;
    } catch (error) {
        console.error("Error creating group:", error);
        throw error;
    }
};
export const createExpense = async (expenseData) => {
    try {
        const response = await fetch(`${API_BASE_URL}/expenses`, {
            method: "POST",
            
            headers: {
    "Content-Type": "application/json",
    ...getAuthHeaders()
},
            body: JSON.stringify(expenseData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to create expense");
        }

        return data;
    } catch (error) {
        console.error("Error creating expense:", error);
        throw error;
    }
};

export const getGroupExpenses = async (groupId) => {
    try {
        
        const response = await fetch(
    `${API_BASE_URL}/expenses/group/${groupId}`,
    {
        headers: getAuthHeaders()
    }
);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to fetch expenses");
        }

        return data;
    } catch (error) {
        console.error("Error fetching expenses:", error);
        throw error;
    }
};

export const getGroupBalances = async (groupId) => {
    try {
        
        const response = await fetch(
    `${API_BASE_URL}/settlements/group/${groupId}`,
    {
        headers: getAuthHeaders()
    }
);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to fetch balances");
        }

        return data;
    } catch (error) {
        console.error("Error fetching group balances:", error);
        throw error;
    }
};
export const createSettlement = async (settlementData) => {
    try {
        const response = await fetch(`${API_BASE_URL}/settlements`, {
            method: "POST",
           
            headers: {
    "Content-Type": "application/json",
    ...getAuthHeaders()
},
            body: JSON.stringify(settlementData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to record settlement");
        }

        return data;
    } catch (error) {
        console.error("Error recording settlement:", error);
        throw error;
    }
};
export const markSettlementCompleted = async (settlementId) => {
    try {
        const response = await fetch(
            `${API_BASE_URL}/settlements/${settlementId}/complete`,
            {
                method: "PATCH",
                
                headers: {
    "Content-Type": "application/json",
    ...getAuthHeaders()
}
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to complete settlement");
        }

        return data;

    } catch (error) {
        console.error("Error completing settlement:", error);
        throw error;
    }
};
// Register a new user
export const registerUser = async (userData) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Registration failed");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    return data;
};

// Login an existing user
export const loginUser = async (credentials) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(credentials)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Login failed");
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    return data;
};