/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1';
import { Html, Head, Body, Container, Section, Text, Img, Hr } from 'npm:@react-email/components@0.0.22';

interface ReauthenticationEmailProps {
  siteName?: string;
  siteUrl?: string;
  recipient?: string;
  token?: string;
}

const styles = {
  main: { backgroundColor: '#ffffff', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  container: { margin: '0 auto', padding: '40px 20px', maxWidth: '560px' },
  logo: { margin: '0 auto 24px', display: 'block' as const },
  heading: { color: 'hsl(216, 13%, 15%)', fontSize: '24px', fontWeight: '700' as const, textAlign: 'center' as const, margin: '0 0 8px' },
  subheading: { color: 'hsl(216, 9%, 45%)', fontSize: '16px', textAlign: 'center' as const, margin: '0 0 32px', lineHeight: '1.5' },
  otpSection: { backgroundColor: 'hsl(216, 50%, 97%)', borderRadius: '12px', padding: '24px', textAlign: 'center' as const, margin: '0 0 24px' },
  otpLabel: { color: 'hsl(216, 9%, 45%)', fontSize: '14px', margin: '0 0 12px' },
  otpCode: { color: 'hsl(220, 91%, 42%)', fontSize: '36px', fontWeight: '700' as const, letterSpacing: '8px', margin: '0 0 12px', fontFamily: 'monospace' },
  otpExpiry: { color: 'hsl(216, 9%, 45%)', fontSize: '12px', margin: '0' },
  divider: { margin: '24px 0' },
  footer: { color: 'hsl(216, 9%, 45%)', fontSize: '12px', textAlign: 'center' as const, margin: '32px 0 0', lineHeight: '1.6' },
};

export default function ReauthenticationEmail({ siteName = 'Ma Taxe Foncière', siteUrl = 'https://www.ma-taxe-fonciere.fr', recipient = '', token = '' }: ReauthenticationEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={styles.main}>
        <Container style={styles.container}>
          <Img src={`${siteUrl}/logo.png`} alt={siteName} width="48" height="48" style={styles.logo} />
          <Text style={styles.heading}>Vérification de sécurité 🛡️</Text>
          <Text style={styles.subheading}>
            Saisissez ce code pour confirmer votre identité et continuer.
          </Text>
          {token && (
            <Section style={styles.otpSection}>
              <Text style={styles.otpLabel}>Code de vérification</Text>
              <Text style={styles.otpCode}>{token}</Text>
              <Text style={styles.otpExpiry}>Ce code expire dans 10 minutes</Text>
            </Section>
          )}
          <Hr style={styles.divider} />
          <Text style={styles.footer}>
            Cet email a été envoyé à {recipient}.<br />
            Si vous n'avez pas fait cette demande, sécurisez votre compte immédiatement.<br />
            © {new Date().getFullYear()} {siteName} — Tous droits réservés.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
