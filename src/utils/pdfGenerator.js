import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const TVA_BY_CATEGORY = {
    Informatique: 20,
    Services: 10,
    Formation: 0
};

export const generateFacturePDF = (facture, client) => {
    const doc = new jsPDF();
    const primaryColor = [26, 86, 219];
    const darkColor = [15, 23, 42];

    // ── Header banner ──────────────────────────────────────────────────────────
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, 210, 40, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("FACTURAPRO", 14, 20);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Application de Gestion des Factures", 14, 30);

    // Facture number top right
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(`FACTURE N° ${facture.numero}`, 210 - 14, 20, { align: "right" });
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Date : ${facture.date_creation}`, 210 - 14, 30, { align: "right" });

    // ── Client block ───────────────────────────────────────────────────────────
    doc.setTextColor(...darkColor);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Facturé à :", 14, 55);

    doc.setFillColor(241, 245, 249);
    doc.roundedRect(14, 58, 90, 35, 3, 3, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...darkColor);
    doc.text(client?.nom || "—", 20, 68);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(client?.email || "", 20, 76);
    doc.text(client?.tel || "", 20, 83);
    doc.text(client?.adresse || "", 20, 90);

    // ── Invoice Details ────────────────────────────────────────────────────────
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(115, 58, 80, 35, 3, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Détails :", 120, 68);
    doc.setFont("helvetica", "normal");
    doc.text(`Statut : ${facture.statut || "—"}`, 120, 76);
    doc.text(`Dépôt : ${facture.date_depot || "—"}`, 120, 83);
    doc.text(`Encaissement : ${facture.date_encaissement || "—"}`, 120, 90);

    // ── Articles Table ─────────────────────────────────────────────────────────
    const rows = (facture.articles || []).map((a) => [
        a.designation,
        a.categorie || "",
        a.quantite,
        `${Number(a.prix_unitaire).toFixed(2)} DH`,
        a.remise ? `${a.remise}%` : "—",
        `${Number(a.total_ligne).toFixed(2)} DH`,
    ]);

    autoTable(doc, {
        startY: 102,
        head: [["Désignation", "Catégorie", "Qté", "P.U. HT", "Remise", "Total HT"]],
        body: rows,
        headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: "bold", fontSize: 10 },
        bodyStyles: { fontSize: 9, textColor: darkColor },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        columnStyles: { 2: { halign: "center" }, 3: { halign: "right" }, 4: { halign: "center" }, 5: { halign: "right" } },
        margin: { left: 14, right: 14 },
    });

    const finalY = doc.lastAutoTable.finalY + 10;

    // ── Totals block ───────────────────────────────────────────────────────────
    const totalHT = Number(facture.total_ht || 0);
    const tva = Number(facture.tva || 0);
    const totalTTC = Number(facture.total_ttc || 0);
    const remiseGlobale = Number(facture.remise_globale || 0);

    const totalsX = 130;
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(totalsX - 5, finalY - 5, 80, remiseGlobale > 0 ? 48 : 38, 3, 3, "F");

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...darkColor);
    doc.text("Total HT :", totalsX, finalY + 5);
    doc.text(`${totalHT.toFixed(2)} DH`, 205, finalY + 5, { align: "right" });

    let y = finalY + 13;
    if (remiseGlobale > 0) {
        doc.text(`Remise globale (${facture.taux_remise_globale || 0}%) :`, totalsX, y);
        doc.text(`- ${remiseGlobale.toFixed(2)} DH`, 205, y, { align: "right" });
        y += 8;
    }
    doc.text(`TVA (${facture.taux_tva || 0}%) :`, totalsX, y);
    doc.text(`${tva.toFixed(2)} DH`, 205, y, { align: "right" });

    y += 10;
    doc.setFillColor(...primaryColor);
    doc.roundedRect(totalsX - 5, y - 6, 80, 14, 3, 3, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    doc.text("TOTAL TTC :", totalsX, y + 4);
    doc.text(`${totalTTC.toFixed(2)} DH`, 205, y + 4, { align: "right" });

    // ── Footer ─────────────────────────────────────────────────────────────────
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(148, 163, 184);
    doc.text("Merci pour votre confiance. Ce document est généré automatiquement par FacturaPro.", 14, 285);
    doc.text(`FacturaPro – ${new Date().getFullYear()}`, 205, 285, { align: "right" });

    doc.save(`Facture_${facture.numero}.pdf`);
};
