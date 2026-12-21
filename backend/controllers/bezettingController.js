const { supabaseAdmin } = require("../config/supabase");

// =====================================================
// GET SEMUA DATA BEZETTING
// =====================================================
const getBezetting = async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from("bezetting")
            .select("*")
            .order("bagian", { ascending: true })
            .order("no_urut", { ascending: true });

        if (error) {
            console.error("Supabase bezetting error:", error);
            return res.status(500).json({
                success: false,
                message: "Gagal mengambil data bezetting",
                error: error.message
            });
        }

        return res.status(200).json({
            success: true,
            message: "Data bezetting berhasil diambil",
            total: (data || []).length,
            data: data || []
        });
    } catch (error) {
        console.error("Get bezetting error:", error);
        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server",
            error: error.message
        });
    }
};

// =====================================================
// TAMBAH DATA BEZETTING
// =====================================================
const createBezetting = async (req, res) => {
    try {
        const {
            bagian,
            kategori,
            no_urut,
            nama_jabatan,
            kelas_jabatan,
            b,
            k,
            selisih,
            keterangan
        } = req.body;

        if (!bagian || !nama_jabatan) {
            return res.status(400).json({
                success: false,
                message: "Bagian dan nama jabatan wajib diisi"
            });
        }

        const numB = Number(b) || 0;
        const numK = Number(k) || 0;
        const numSelisih = selisih !== undefined && selisih !== null && selisih !== ""
            ? Number(selisih)
            : numB - numK;

        let nextNo = Number(no_urut) || 0;
        if (!nextNo) {
            const { data: lastRow } = await supabaseAdmin
                .from("bezetting")
                .select("no_urut")
                .eq("bagian", bagian.trim())
                .order("no_urut", { ascending: false })
                .limit(1)
                .maybeSingle();
            nextNo = (lastRow?.no_urut || 0) + 1;
        }

        const { data, error } = await supabaseAdmin
            .from("bezetting")
            .insert([
                {
                    bagian: bagian.trim(),
                    kategori: (kategori || "Umum").trim(),
                    no_urut: nextNo,
                    nama_jabatan: nama_jabatan.trim(),
                    kelas_jabatan: Number(kelas_jabatan) || 0,
                    b: numB,
                    k: numK,
                    selisih: numSelisih,
                    keterangan: keterangan ? keterangan.trim() : null
                }
            ])
            .select()
            .single();

        if (error) {
            console.error("Create bezetting error:", error);
            return res.status(500).json({
                success: false,
                message: "Gagal menambahkan data bezetting",
                error: error.message
            });
        }

        return res.status(201).json({
            success: true,
            message: "Data bezetting berhasil ditambahkan",
            data
        });
    } catch (error) {
        console.error("Create bezetting error:", error);
        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server",
            error: error.message
        });
    }
};

// =====================================================
// UPDATE DATA BEZETTING
// =====================================================
const updateBezetting = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            bagian,
            kategori,
            no_urut,
            nama_jabatan,
            kelas_jabatan,
            b,
            k,
            selisih,
            keterangan
        } = req.body;

        const updateData = { updated_at: new Date().toISOString() };
        if (bagian !== undefined) updateData.bagian = bagian.trim();
        if (kategori !== undefined) updateData.kategori = kategori.trim();
        if (no_urut !== undefined) updateData.no_urut = Number(no_urut) || 0;
        if (nama_jabatan !== undefined) updateData.nama_jabatan = nama_jabatan.trim();
        if (kelas_jabatan !== undefined) updateData.kelas_jabatan = Number(kelas_jabatan) || 0;
        if (b !== undefined) updateData.b = Number(b) || 0;
        if (k !== undefined) updateData.k = Number(k) || 0;
        if (selisih !== undefined) updateData.selisih = Number(selisih) || 0;
        if (keterangan !== undefined) updateData.keterangan = keterangan ? keterangan.trim() : null;

        const { data, error } = await supabaseAdmin
            .from("bezetting")
            .update(updateData)
            .eq("id", id)
            .select()
            .single();

        if (error) {
            console.error("Update bezetting error:", error);
            return res.status(500).json({
                success: false,
                message: "Gagal memperbarui data bezetting",
                error: error.message
            });
        }

        return res.status(200).json({
            success: true,
            message: "Data bezetting berhasil diperbarui",
            data
        });
    } catch (error) {
        console.error("Update bezetting error:", error);
        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server",
            error: error.message
        });
    }
};

// =====================================================
// HAPUS DATA BEZETTING
// =====================================================
const deleteBezetting = async (req, res) => {
    try {
        const { id } = req.params;

        const { data, error } = await supabaseAdmin
            .from("bezetting")
            .delete()
            .eq("id", id)
            .select()
            .single();

        if (error) {
            console.error("Delete bezetting error:", error);
            return res.status(500).json({
                success: false,
                message: "Gagal menghapus data bezetting",
                error: error.message
            });
        }

        return res.status(200).json({
            success: true,
            message: "Data bezetting berhasil dihapus",
            data
        });
    } catch (error) {
        console.error("Delete bezetting error:", error);
        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server",
            error: error.message
        });
    }
};

module.exports = {
    getBezetting,
    createBezetting,
    updateBezetting,
    deleteBezetting
};
