/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1';
import { Html, Head, Body, Container, Text, Button, Img, Hr } from 'npm:@react-email/components@0.0.22';

interface InviteEmailProps {
  siteName?: string;
  siteUrl?: string;
  confirmationUrl?: string;
  recipient?: string;
}

const styles = {
  main: { backgroundColor: '#ffffff', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  container: { margin: '0 auto', padding: '40px 20px', maxWidth: '560px' },
  logo: { margin: '0 auto 24px', display: 'block' as const },
  heading: { color: 'hsl(216, 13%, 15%)', fontSize: '24px', fontWeight: '700' as const, textAlign: 'center' as const, margin: '0 0 8px' },
  subheading: { color: 'hsl(216, 9%, 45%)', fontSize: '16px', textAlign: 'center' as const, margin: '0 0 32px', lineHeight: '1.5' },
  button: { backgroundColor: 'hsl(220, 91%, 42%)', color: '#ffffff', borderRadius: '12px', fontSize: '16px', fontWeight: '600' as const, textDecoration: 'none', textAlign: 'center' as const, display: 'block', padding: '14px 24px', width: '100%' },
  divider: { margin: '24px 0' },
  footer: { color: 'hsl(216, 9%, 45%)', fontSize: '12px', textAlign: 'center' as const, margin: '32px 0 0', lineHeight: '1.6' },
};

export default function InviteEmail({ siteName = 'Ma Taxe Foncière', siteUrl = 'https://www.ma-taxe-fonciere.fr', confirmationUrl = '', recipient = '' }: InviteEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={styles.main}>
        <Container style={styles.container}>
          <Img src={`${siteUrl}/logo.png`} alt={siteName} width="48" height="48" style={styles.logo} />
          <Text style={styles.heading}>Vous êtes invité(e) ! 🎉</Text>
          <Text style={styles.subheading}>
            Vous avez été invité(e) à rejoindre {siteName}. Cliquez ci-dessous pour accepter l'invitation et créer votre compte.
          </Text>
          {confirmationUrl && (
            <Button href={confirmationUrl} style={styles.button}>
              Accepter l'invitation
            </Button>
          )}
          <Hr style={styles.divider} />
          <Text style={styles.footer}>
            Cet email a été envoyé à {recipient}.<br />
            Si vous n'attendiez pas cette invitation, vous pouvez ignorer ce message.<br />
            © {new Date().getFullYear()} {siteName} — Tous droits réservés.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
