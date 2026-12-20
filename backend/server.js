
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const supabase = require("./supabase");
const multer = require("multer");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 15 * 1024 * 1024
    }
});
const app = express();

app.use(cors());
app.use(express.json());

console.log("SERVER FILE UPDATED");

// Home route
app.get("/", (req, res) => {
    res.send("CampusDrive API is running!");
});

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy",
        roll_no: "2500320101142",
        problem: "Problem 3: CampusDrive",
        commit: process.env.RENDER_GIT_COMMIT || "unknown"
    });
});

// Test route
app.get("/test", (req, res) => {
    res.send("TEST ROUTE WORKING");
});

// Database connection test
app.get("/api/test-db", async (req, res) => {
    const { data, error } = await supabase
        .from("tenants")
        .select("*")
        .limit(1);

    if (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }

    res.json({
        success: true,
        message: "Supabase database connected!"
    });
});

// User registration
app.post("/api/register", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    const { data, error } = await supabase.auth.signUp({
        email,
        password
    });

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    res.status(201).json({
        success: true,
        message: "Registration successful",
        user: data.user
    });
});


// LOGIN API
app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        return res.status(401).json({
            success: false,
            message: error.message
        });
    }

    res.status(200).json({
        success: true,
        message: "Login successful",
        user: data.user,
        session: data.session
    });
});
// Create tenant and assign owner
app.post("/api/tenants", async (req, res) => {
    const { name, user_id } = req.body;

    if (!name || !user_id) {
        return res.status(400).json({
            success: false,
            message: "Tenant name and user ID are required"
        });
    }

    const invite_code = crypto
        .randomBytes(6)
        .toString("hex")
        .toUpperCase();

    const { data: tenant, error } = await supabase
        .from("tenants")
        .insert([{ name, invite_code }])
        .select()
        .single();

    if (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }

    const { error: memberError } = await supabase
        .from("memberships")
        .insert([{
            tenant_id: tenant.id,
            user_id,
            role: "owner"
        }]);

    if (memberError) {
        await supabase
            .from("tenants")
            .delete()
            .eq("id", tenant.id);

        return res.status(500).json({
            success: false,
            message: memberError.message
        });
    }

    res.status(201).json({
        success: true,
        message: "Tenant created successfully",
        tenant
    });
});

app.post("/api/tenants/join", async (req, res) => {
    const { invite_code, user_id } = req.body;

    if (!invite_code || !user_id) {
        return res.status(400).json({
            success: false,
            message: "Invite code and user ID are required"
        });
    }

    const { data: tenant, error } = await supabase
        .from("tenants")
        .select("*")
        .eq("invite_code", invite_code)
        .single();

    if (error || !tenant) {
        return res.status(404).json({
            success: false,
            message: "Invalid invite code"
        });
    }

    const { data: membership, error: memberError } = await supabase
        .from("memberships")
        .insert([{
            tenant_id: tenant.id,
            user_id,
            role: "member"
        }])
        .select()
        .single();

    if (memberError) {
        return res.status(400).json({
            success: false,
            message: memberError.message
        });
    }

    res.status(201).json({
        success: true,
        message: "Successfully joined tenant!",
        tenant,
        membership
    });
});


app.post("/api/files", upload.single("file"), async (req, res) => {
    try {
        const { tenant_id, user_id } = req.body;

        if (!req.file || !tenant_id || !user_id) {
            return res.status(400).json({
                success: false,
                message: "File, tenant ID and user ID are required"
            });
        }

        // Check membership
        const { data: membership, error: memberError } = await supabase
            .from("memberships")
            .select("*")
            .eq("tenant_id", tenant_id)
            .eq("user_id", user_id)
            .single();

        if (memberError || !membership) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this tenant"
            });
        }

        // Allowed file types
        const allowedTypes = [
            "application/pdf",
            "image/png",
            "image/jpeg",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ];

        if (!allowedTypes.includes(req.file.mimetype)) {
            return res.status(400).json({
                success: false,
                message: "Only PDF, PNG, JPG and DOCX files are allowed"
            });
        }

        // Check tenant storage usage (all versions)
        const { data: tenantFiles, error: usageError } = await supabase
            .from("files")
            .select("id")
            .eq("tenant_id", tenant_id);

        if (usageError) throw usageError;

        let usedBytes = 0;

        for (const file of tenantFiles) {
            const { data: versions, error: versionError } = await supabase
                .from("file_versions")
                .select("file_size")
                .eq("file_id", file.id);

            if (versionError) throw versionError;

            for (const version of versions) {
                usedBytes += Number(version.file_size);
            }
        }

        const quota = 15 * 1024 * 1024;

        if (usedBytes + req.file.size > quota) {
            return res.status(400).json({
                success: false,
                message: "Tenant storage quota exceeded",
                usedBytes,
                availableBytes: quota - usedBytes,
                requestedBytes: req.file.size
            });
        }

        // Find existing file with same name
        const { data: existingFile } = await supabase
            .from("files")
            .select("*")
            .eq("tenant_id", tenant_id)
            .eq("file_name", req.file.originalname)
            .maybeSingle();

        let fileId;
        let versionNumber;

        if (existingFile) {
            fileId = existingFile.id;
            versionNumber = existingFile.current_version + 1;
        } else {
            const { data: newFile, error: fileError } = await supabase
                .from("files")
                .insert([{
                    tenant_id,
                    file_name: req.file.originalname,
                    current_version: 1
                }])
                .select()
                .single();

            if (fileError) throw fileError;

            fileId = newFile.id;
            versionNumber = 1;
        }

        const storagePath =
            `${tenant_id}/${fileId}/v${versionNumber}`;

        // Upload to Supabase Storage
        const { error: storageError } = await supabase.storage
            .from("campusdrive-files")
            .upload(storagePath, req.file.buffer, {
                contentType: req.file.mimetype,
                upsert: false
            });

        if (storageError) throw storageError;

        // Save version information
        const { data: version, error: versionError } = await supabase
            .from("file_versions")
            .insert([{
                file_id: fileId,
                version_number: versionNumber,
                storage_path: storagePath,
                file_size: req.file.size
            }])
            .select()
            .single();

        if (versionError) {
            await supabase.storage
                .from("campusdrive-files")
                .remove([storagePath]);
            throw versionError;
        }

        if (existingFile) {
    await supabase
        .from("files")
        .update({ current_version: versionNumber })
        .eq("id", fileId);

    // Keep only the latest 3 versions
    const { data: allVersions, error: allVersionsError } =
        await supabase
            .from("file_versions")
            .select("*")
            .eq("file_id", fileId)
            .order("version_number", { ascending: false });

    if (allVersionsError) throw allVersionsError;

    const oldVersions = allVersions.slice(3);

    if (oldVersions.length > 0) {
        const oldPaths = oldVersions.map(v => v.storage_path);

        // Delete old versions from cloud storage
        const { error: storageDeleteError } = await supabase.storage
            .from("campusdrive-files")
            .remove(oldPaths);

        if (storageDeleteError) throw storageDeleteError;

        // Delete old version records
        const oldIds = oldVersions.map(v => v.id);

        const { error: dbDeleteError } = await supabase
            .from("file_versions")
            .delete()
            .in("id", oldIds);

        if (dbDeleteError) throw dbDeleteError;
    }
}

        // Activity log
        await supabase.from("activity_logs").insert([{
            tenant_id,
            user_id,
            action: "upload",
            file_id: fileId
        }]);

        res.status(201).json({
            success: true,
            message: "File uploaded successfully",
            file_id: fileId,
            version_number: versionNumber,
            file_name: req.file.originalname,
            file_size: req.file.size
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// Get files of a tenant
app.get("/api/files", async (req, res) => {
    try {
        const { tenant_id, user_id } = req.query;

        if (!tenant_id || !user_id) {
            return res.status(400).json({
                success: false,
                message: "Tenant ID and user ID are required"
            });
        }

        // Check membership
        const { data: membership, error: memberError } = await supabase
            .from("memberships")
            .select("*")
            .eq("tenant_id", tenant_id)
            .eq("user_id", user_id)
            .single();

        if (memberError || !membership) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this tenant"
            });
        }

        // Fetch tenant files
        const { data: files, error } = await supabase
            .from("files")
            .select("*")
            .eq("tenant_id", tenant_id);

        if (error) throw error;

        res.json({
            success: true,
            total_files: files.length,
            files
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

app.get("/api/tenants/:id", async (req, res) => {
    try {
        const tenant_id = req.params.id;
        const user_id = req.query.user_id;

        if (!user_id) {
            return res.status(400).json({
                success: false,
                message: "User ID is required"
            });
        }

        const { data: membership, error: memberError } = await supabase
            .from("memberships")
            .select("role")
            .eq("tenant_id", tenant_id)
            .eq("user_id", user_id)
            .single();

       if (memberError || !membership) {
    return res.status(403).json({
        success: false,
        message: "Membership check failed",
        debug: {
            tenant_id,
            user_id,
            error: memberError?.message || null,
            code: memberError?.code || null
        }
    });
}

        const { data: tenant, error } = await supabase
            .from("tenants")
            .select("id, name, invite_code")
            .eq("id", tenant_id)
            .single();

        if (error) throw error;

        res.json({
            success: true,
            tenant: {
                ...tenant,
                role: membership.role
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Get tenant storage usage
app.get("/api/tenants/:id/usage", async (req, res) => {
    try {
        const tenant_id = req.params.id;
        const user_id = req.query.user_id;

        if (!user_id) {
            return res.status(400).json({
                success: false,
                message: "User ID is required"
            });
        }

        // Check membership
        const { data: membership, error: memberError } = await supabase
            .from("memberships")
            .select("*")
            .eq("tenant_id", tenant_id)
            .eq("user_id", user_id)
            .single();

        if (memberError || !membership) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this tenant"
            });
        }

        // Get tenant files
        const { data: files, error } = await supabase
            .from("files")
            .select("id")
            .eq("tenant_id", tenant_id);

        if (error) throw error;

        let usedBytes = 0;

        for (const file of files) {
            const { data: versions, error: versionError } = await supabase
                .from("file_versions")
                .select("file_size")
                .eq("file_id", file.id);

            if (versionError) throw versionError;

            for (const version of versions) {
                usedBytes += Number(version.file_size);
            }
        }

        const quotaBytes = 15 * 1024 * 1024;

        res.json({
            success: true,
            tenant_id,
            used_bytes: usedBytes,
            quota_bytes: quotaBytes,
            available_bytes: quotaBytes - usedBytes,
            used_mb: Number((usedBytes / (1024 * 1024)).toFixed(2)),
            quota_mb: 15
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// Delete a file
app.delete("/api/files/:id", async (req, res) => {
    try {
        const file_id = req.params.id;
        const { tenant_id, user_id } = req.query;

        if (!tenant_id || !user_id) {
            return res.status(400).json({
                success: false,
                message: "Tenant ID and user ID are required"
            });
        }

        // Check membership
        const { data: membership, error: memberError } = await supabase
            .from("memberships")
            .select("*")
            .eq("tenant_id", tenant_id)
            .eq("user_id", user_id)
            .single();

        if (memberError || !membership) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this tenant"
            });
        }

        // Confirm file belongs to this tenant
        const { data: file, error: fileError } = await supabase
            .from("files")
            .select("*")
            .eq("id", file_id)
            .eq("tenant_id", tenant_id)
            .single();

        if (fileError || !file) {
            return res.status(404).json({
                success: false,
                message: "File not found in this tenant"
            });
        }

        // Get all versions
        const { data: versions, error: versionError } = await supabase
            .from("file_versions")
            .select("*")
            .eq("file_id", file_id);

        if (versionError) throw versionError;

        // Remove files from cloud storage
        const paths = versions.map(v => v.storage_path);

        if (paths.length > 0) {
            const { error: storageError } = await supabase.storage
                .from("campusdrive-files")
                .remove(paths);

            if (storageError) throw storageError;
        }

        // Delete database record
        const { error: deleteError } = await supabase
            .from("files")
            .delete()
            .eq("id", file_id)
            .eq("tenant_id", tenant_id);

        if (deleteError) throw deleteError;

        // Activity log
        await supabase.from("activity_logs").insert([{
            tenant_id,
            user_id,
            action: "delete",
            file_id: null
        }]);

        res.json({
            success: true,
            message: "File and all its versions deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Create a 10-minute share link
app.post("/api/files/:id/share", async (req, res) => {
    try {
        const file_id = req.params.id;
        const { tenant_id, user_id } = req.body;

        if (!tenant_id || !user_id) {
            return res.status(400).json({
                success: false,
                message: "Tenant ID and user ID are required"
            });
        }

        // Check membership
        const { data: membership, error: memberError } = await supabase
            .from("memberships")
            .select("*")
            .eq("tenant_id", tenant_id)
            .eq("user_id", user_id)
            .single();

        if (memberError || !membership) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this tenant"
            });
        }

        // Confirm file belongs to tenant
        const { data: file, error: fileError } = await supabase
            .from("files")
            .select("*")
            .eq("id", file_id)
            .eq("tenant_id", tenant_id)
            .single();

        if (fileError || !file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        // Get current version
        const { data: version, error: versionError } = await supabase
            .from("file_versions")
            .select("*")
            .eq("file_id", file_id)
            .eq("version_number", file.current_version)
            .single();

        if (versionError || !version) throw versionError;

        const token = crypto.randomBytes(32).toString("hex");
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        const { error: shareError } = await supabase
            .from("share_links")
            .insert([{
                file_version_id: version.id,
                token,
                expires_at: expiresAt.toISOString()
            }]);

        if (shareError) throw shareError;

        await supabase.from("activity_logs").insert([{
            tenant_id,
            user_id,
            action: "share",
            file_id
        }]);

        res.status(201).json({
            success: true,
            message: "Share link created. It expires in 10 minutes.",
            share_url: `${req.protocol}://${req.get("host")}/s/${token}`,
            expires_at: expiresAt.toISOString()
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Access a shared file
app.get("/s/:token", async (req, res) => {
    try {
        const { token } = req.params;

        // Find share link
        const { data: share, error } = await supabase
            .from("share_links")
            .select("*")
            .eq("token", token)
            .maybeSingle();

        if (error) throw error;

        if (!share) {
            return res.status(404).json({
                success: false,
                message: "Share link not found"
            });
        }

        // Check expiry
        const remainingMs =
            new Date(share.expires_at).getTime() - Date.now();

        if (remainingMs <= 0) {
            return res.status(410).json({
                success: false,
                message: "This share link has expired"
            });
        }

        // Get file version
        const { data: version, error: versionError } = await supabase
            .from("file_versions")
            .select("*")
            .eq("id", share.file_version_id)
            .single();

        if (versionError || !version) throw versionError;

        // Get file details
        const { data: file, error: fileError } = await supabase
            .from("files")
            .select("*")
            .eq("id", version.file_id)
            .single();

        if (fileError || !file) throw fileError;

        // Generate a temporary download URL
        const expiresIn = Math.max(1, Math.floor(remainingMs / 1000));

        const { data: signedUrl, error: signedError } =
            await supabase.storage
                .from("campusdrive-files")
                .createSignedUrl(
                    version.storage_path,
                    expiresIn,
                    { download: file.file_name }
                );

        if (signedError) throw signedError;

        await supabase.from("activity_logs").insert([{
            tenant_id: file.tenant_id,
            user_id: null,
            action: "download",
            file_id: file.id
        }]);

        return res.redirect(signedUrl.signedUrl);

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// Get file version history
app.get("/api/files/:id/versions", async (req, res) => {
    try {
        const { tenant_id, user_id } = req.query;
        const file_id = req.params.id;

        if (!tenant_id || !user_id) {
            return res.status(400).json({
                success: false,
                message: "Tenant ID and user ID are required"
            });
        }

        const { data: membership } = await supabase
            .from("memberships")
            .select("*")
            .eq("tenant_id", tenant_id)
            .eq("user_id", user_id)
            .maybeSingle();

        if (!membership) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this tenant"
            });
        }

        const { data: file, error: fileError } = await supabase
            .from("files")
            .select("*")
            .eq("id", file_id)
            .eq("tenant_id", tenant_id)
            .maybeSingle();

        if (fileError) throw fileError;

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        const { data: versions, error } = await supabase
            .from("file_versions")
            .select("id, version_number, file_size, created_at")
            .eq("file_id", file_id)
            .order("version_number", { ascending: false });

        if (error) throw error;

        res.json({
            success: true,
            current_version: file.current_version,
            total_versions: versions.length,
            versions
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Restore an older file version
app.post("/api/files/:id/restore/:version", async (req, res) => {
    try {
        const file_id = req.params.id;
        const version_number = Number(req.params.version);
        const { tenant_id, user_id } = req.body;

        if (!tenant_id || !user_id) {
            return res.status(400).json({
                success: false,
                message: "Tenant ID and user ID are required"
            });
        }

        const { data: membership } = await supabase
            .from("memberships")
            .select("*")
            .eq("tenant_id", tenant_id)
            .eq("user_id", user_id)
            .maybeSingle();

        if (!membership) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this tenant"
            });
        }

        const { data: file } = await supabase
            .from("files")
            .select("*")
            .eq("id", file_id)
            .eq("tenant_id", tenant_id)
            .maybeSingle();

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        const { data: oldVersion, error } = await supabase
            .from("file_versions")
            .select("*")
            .eq("file_id", file_id)
            .eq("version_number", version_number)
            .maybeSingle();

        if (error) throw error;

        if (!oldVersion) {
            return res.status(404).json({
                success: false,
                message: "Version not found"
            });
        }

        const newVersionNumber = file.current_version + 1;
        const newPath = `${tenant_id}/${file_id}/v${newVersionNumber}`;

        const { data: downloaded, error: downloadError } =
            await supabase.storage
                .from("campusdrive-files")
                .download(oldVersion.storage_path);

        if (downloadError) throw downloadError;

        const buffer = Buffer.from(await downloaded.arrayBuffer());

        const mimeType = {
    pdf: "application/pdf",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
};

const extension = file.file_name.split(".").pop().toLowerCase();

const { error: uploadError } = await supabase.storage
    .from("campusdrive-files")
    .upload(newPath, buffer, {
        contentType: mimeType[extension] || "application/octet-stream",
        upsert: false
    });

        if (uploadError) throw uploadError;

        const { error: insertError } = await supabase
            .from("file_versions")
            .insert([{
                file_id,
                version_number: newVersionNumber,
                storage_path: newPath,
                file_size: oldVersion.file_size
            }]);

        if (insertError) {
            await supabase.storage.from("campusdrive-files").remove([newPath]);
            throw insertError;
        }

        await supabase
            .from("files")
            .update({ current_version: newVersionNumber })
            .eq("id", file_id);

        await supabase.from("activity_logs").insert([{
            tenant_id,
            user_id,
            action: "restore",
            file_id
        }]);

        res.json({
            success: true,
            message: "File version restored successfully",
            restored_from: version_number,
            new_current_version: newVersionNumber
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});


// Get tenant activity logs
app.get("/api/tenants/:id/activity", async (req, res) => {
    try {
        const tenant_id = req.params.id;
        const user_id = req.query.user_id;

        if (!user_id) {
            return res.status(400).json({
                success: false,
                message: "User ID is required"
            });
        }

        const { data: membership } = await supabase
            .from("memberships")
            .select("*")
            .eq("tenant_id", tenant_id)
            .eq("user_id", user_id)
            .maybeSingle();

        if (!membership) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this tenant"
            });
        }

        const { data: logs, error } = await supabase
            .from("activity_logs")
            .select("*")
            .eq("tenant_id", tenant_id)
            .order("created_at", { ascending: false })
            .limit(100);

        if (error) throw error;

        res.json({
            success: true,
            total_activities: logs.length,
            activities: logs
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
