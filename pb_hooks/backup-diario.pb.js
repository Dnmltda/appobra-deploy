/// <reference path="../pb_data/types.d.ts" />

// ============================================================
// Backup diário fora do Fly (pedido do Diego, 02/12/2026).
// Todo dia às 3h (horário de Brasília) o servidor gera o backup completo
// (banco + fotos e documentos) e guarda no armazenamento externo (Cloudflare
// R2, compatível com S3). Ficam as 7 últimas cópias; a mais antiga sai sozinha.
// Se um backup falhar, o titular recebe o aviso no sino e por e-mail.
//
// As chaves ficam só nos Secrets do Fly (nunca no código):
//   BACKUP_S3_ENDPOINT   -> ex.: https://<id-da-conta>.r2.cloudflarestorage.com
//   BACKUP_S3_BUCKET     -> nome do bucket (ex.: appobra-backups)
//   BACKUP_S3_ACCESS_KEY -> Access Key ID
//   BACKUP_S3_SECRET     -> Secret Access Key
//   BACKUP_S3_REGION     -> opcional (R2 usa "auto")
//   BACKUP_CRON / BACKUP_COPIAS -> opcionais, só para teste (padrão 3h e 7 cópias)
// Sem essas variáveis, nada muda (o backup automático fica como estava).
// ============================================================

onBootstrap((e) => {
  e.next();
  const v = (n) => String($os.getenv(n) || "").trim();
  const faltam = ["BACKUP_S3_ENDPOINT", "BACKUP_S3_BUCKET", "BACKUP_S3_ACCESS_KEY", "BACKUP_S3_SECRET"].filter((n) => !v(n));
  if (faltam.length) {
    console.log(`[backup-diario] backup externo desligado (faltam: ${faltam.join(", ")}).`);
    return;
  }
  try {
    const s = e.app.settings();
    s.backups.cron = v("BACKUP_CRON") || "0 6 * * *"; // 06:00 UTC = 03:00 em Brasília
    s.backups.cronMaxKeep = Number(v("BACKUP_COPIAS")) || 7;
    s.backups.s3.enabled = true;
    s.backups.s3.endpoint = v("BACKUP_S3_ENDPOINT");
    s.backups.s3.bucket = v("BACKUP_S3_BUCKET");
    s.backups.s3.region = v("BACKUP_S3_REGION") || "auto";
    s.backups.s3.accessKey = v("BACKUP_S3_ACCESS_KEY");
    s.backups.s3.secret = v("BACKUP_S3_SECRET");
    s.backups.s3.forcePathStyle = true;
    e.app.save(s);
    console.log(`[backup-diario] backup diário ligado: "${s.backups.cron}" (UTC), ${s.backups.cronMaxKeep} cópias, bucket "${s.backups.s3.bucket}".`);
  } catch (err) {
    console.log("[backup-diario] Erro ao ligar o backup externo:", err);
  }
});

// Backup que falhou: avisa o titular (sino e e-mail). O erro continua sendo
// devolvido normalmente (quem pediu o backup também vê a falha).
onBackupCreate((e) => {
  try {
    e.next();
    console.log(`[backup-diario] backup gravado: ${e.name}`);
  } catch (err) {
    const motivo = String(err && err.message ? err.message : err).slice(0, 300);
    console.log(`[backup-diario] FALHA no backup ${e.name}: ${motivo}`);
    try {
      const av = require(`${__hooks}/avisos-lib.js`);
      const quando = new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 16).replace("T", " ");
      const msg = `O backup automático do APP OBRA falhou (${quando}). Motivo: ${motivo}. Os dados continuam no servidor; peça para conferir o backup.`;
      av.titulares(e.app).forEach((u) => {
        av.notificar(e.app, u.id, msg, "/configuracoes", "seguranca");
        try {
          e.app.newMailClient().send(new MailerMessage({
            from: { address: e.app.settings().meta.senderAddress, name: "APP OBRA" },
            to: [{ address: u.get("email") }],
            subject: "APP OBRA: o backup automático falhou",
            text: msg,
          }));
        } catch (errMail) {
          console.log("[backup-diario] Erro ao mandar o e-mail do aviso:", errMail);
        }
      });
    } catch (errAviso) {
      console.log("[backup-diario] Erro ao avisar a falha:", errAviso);
    }
    throw err;
  }
});
