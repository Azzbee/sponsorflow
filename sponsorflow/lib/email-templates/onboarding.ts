/**
 * Email templates for onboarding flow
 */

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export const getWelcomeEmail = (userName: string, organizationName: string): EmailTemplate => ({
  subject: 'Welcome to SponsorFlow! 🎉',
  html: `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to SponsorFlow</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to SponsorFlow!</h1>
        </div>

        <div style="background: #ffffff; padding: 40px 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
          <p style="font-size: 16px; margin-bottom: 20px;">Hi ${userName},</p>

          <p style="font-size: 16px; margin-bottom: 20px;">
            Welcome to SponsorFlow! We're thrilled to have ${organizationName} join our community of successful sponsorship managers.
          </p>

          <p style="font-size: 16px; margin-bottom: 20px;">
            You've taken the first step toward transforming how you manage sponsorships. Here's what you can do now:
          </p>

          <div style="background: #f9fafb; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #667eea;">Quick Start Guide</h3>
            <ul style="margin: 0; padding-left: 20px;">
              <li style="margin-bottom: 10px;">Add your first company or sponsor</li>
              <li style="margin-bottom: 10px;">Create a deal in your pipeline</li>
              <li style="margin-bottom: 10px;">Set up email templates for outreach</li>
              <li style="margin-bottom: 10px;">Invite your team members</li>
            </ul>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="https://app.sponsorflow.com/dashboard" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
              Go to Dashboard
            </a>
          </div>

          <p style="font-size: 16px; margin-bottom: 20px;">
            Need help? Check out our <a href="https://docs.sponsorflow.com" style="color: #667eea; text-decoration: none;">documentation</a> or reply to this email.
          </p>

          <p style="font-size: 16px; margin-bottom: 0;">
            Best regards,<br>
            The SponsorFlow Team
          </p>
        </div>

        <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 14px;">
          <p>SponsorFlow - Simplify Your Sponsorship Management</p>
          <p style="margin-top: 10px;">
            <a href="https://sponsorflow.com" style="color: #667eea; text-decoration: none; margin: 0 10px;">Website</a>
            <a href="https://docs.sponsorflow.com" style="color: #667eea; text-decoration: none; margin: 0 10px;">Docs</a>
            <a href="https://sponsorflow.com/support" style="color: #667eea; text-decoration: none; margin: 0 10px;">Support</a>
          </p>
        </div>
      </body>
    </html>
  `,
  text: `
Welcome to SponsorFlow!

Hi ${userName},

Welcome to SponsorFlow! We're thrilled to have ${organizationName} join our community of successful sponsorship managers.

You've taken the first step toward transforming how you manage sponsorships. Here's what you can do now:

Quick Start Guide:
- Add your first company or sponsor
- Create a deal in your pipeline
- Set up email templates for outreach
- Invite your team members

Go to your dashboard: https://app.sponsorflow.com/dashboard

Need help? Check out our documentation at https://docs.sponsorflow.com or reply to this email.

Best regards,
The SponsorFlow Team

SponsorFlow - Simplify Your Sponsorship Management
Website: https://sponsorflow.com
Docs: https://docs.sponsorflow.com
Support: https://sponsorflow.com/support
  `,
});

export const getDay1TipsEmail = (userName: string): EmailTemplate => ({
  subject: 'SponsorFlow Quick Start Guide 🚀',
  html: `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>SponsorFlow Quick Start Guide</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #ffffff; padding: 40px 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h1 style="color: #1f2937; font-size: 24px; margin-bottom: 20px;">Getting the Most Out of SponsorFlow</h1>

          <p style="font-size: 16px; margin-bottom: 20px;">Hi ${userName},</p>

          <p style="font-size: 16px; margin-bottom: 20px;">
            Now that you're set up, let's dive into some key features that will help you succeed with sponsorships:
          </p>

          <div style="margin: 30px 0;">
            <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 20px; margin-bottom: 20px; border-radius: 4px;">
              <h3 style="margin-top: 0; color: #1e40af;">📊 Visual Pipeline</h3>
              <p style="margin-bottom: 0;">Track deals through stages and visualize your sponsorship funnel. Drag and drop to update deal status instantly.</p>
            </div>

            <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; margin-bottom: 20px; border-radius: 4px;">
              <h3 style="margin-top: 0; color: #047857;">✉️ Email Templates</h3>
              <p style="margin-bottom: 0;">Create personalized templates with merge fields. Save hours on outreach while maintaining a personal touch.</p>
            </div>

            <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin-bottom: 20px; border-radius: 4px;">
              <h3 style="margin-top: 0; color: #92400e;">🔔 Smart Reminders</h3>
              <p style="margin-bottom: 0;">Never miss a follow-up. Set automatic reminders based on activities and deal stages.</p>
            </div>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="https://app.sponsorflow.com/dashboard" style="display: inline-block; background: #3b82f6; color: white; padding: 14px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
              Explore Your Dashboard
            </a>
          </div>

          <p style="font-size: 16px; margin-bottom: 0;">
            Happy sponsoring!<br>
            The SponsorFlow Team
          </p>
        </div>
      </body>
    </html>
  `,
  text: `
Getting the Most Out of SponsorFlow

Hi ${userName},

Now that you're set up, let's dive into some key features that will help you succeed with sponsorships:

📊 Visual Pipeline
Track deals through stages and visualize your sponsorship funnel. Drag and drop to update deal status instantly.

✉️ Email Templates
Create personalized templates with merge fields. Save hours on outreach while maintaining a personal touch.

🔔 Smart Reminders
Never miss a follow-up. Set automatic reminders based on activities and deal stages.

Explore your dashboard: https://app.sponsorflow.com/dashboard

Happy sponsoring!
The SponsorFlow Team
  `,
});

export const getDay3TipsEmail = (userName: string): EmailTemplate => ({
  subject: 'Tips for Sponsorship Success 💡',
  html: `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Tips for Sponsorship Success</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #ffffff; padding: 40px 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h1 style="color: #1f2937; font-size: 24px; margin-bottom: 20px;">3 Tips for Sponsorship Success</h1>

          <p style="font-size: 16px; margin-bottom: 20px;">Hi ${userName},</p>

          <p style="font-size: 16px; margin-bottom: 20px;">
            Here are some proven strategies to help you close more sponsorship deals:
          </p>

          <div style="margin: 30px 0;">
            <h3 style="color: #1f2937; margin-bottom: 10px;">1. Personalize Every Outreach</h3>
            <p style="margin-bottom: 20px;">
              Use SponsorFlow's merge fields to automatically personalize emails with company names, contact names, and custom fields. Personalized outreach gets 2-3x better response rates.
            </p>

            <h3 style="color: #1f2937; margin-bottom: 10px;">2. Follow Up Consistently</h3>
            <p style="margin-bottom: 20px;">
              Set reminders for every interaction. The fortune is in the follow-up - most deals close after the 5th-7th touchpoint.
            </p>

            <h3 style="color: #1f2937; margin-bottom: 10px;">3. Track Everything</h3>
            <p style="margin-bottom: 20px;">
              Log all activities and notes in SponsorFlow. This creates a valuable history and helps your team collaborate effectively.
            </p>
          </div>

          <div style="background: #f9fafb; border: 1px solid #e5e7eb; padding: 20px; border-radius: 6px; margin: 20px 0;">
            <p style="margin: 0; font-style: italic; color: #6b7280;">
              "SponsorFlow helped us increase our sponsorship revenue by 40% in the first quarter. The pipeline visibility and reminders were game-changers." - Sarah M., Event Manager
            </p>
          </div>

          <p style="font-size: 16px; margin-bottom: 0;">
            Keep up the great work!<br>
            The SponsorFlow Team
          </p>
        </div>
      </body>
    </html>
  `,
  text: `
3 Tips for Sponsorship Success

Hi ${userName},

Here are some proven strategies to help you close more sponsorship deals:

1. Personalize Every Outreach
Use SponsorFlow's merge fields to automatically personalize emails with company names, contact names, and custom fields. Personalized outreach gets 2-3x better response rates.

2. Follow Up Consistently
Set reminders for every interaction. The fortune is in the follow-up - most deals close after the 5th-7th touchpoint.

3. Track Everything
Log all activities and notes in SponsorFlow. This creates a valuable history and helps your team collaborate effectively.

"SponsorFlow helped us increase our sponsorship revenue by 40% in the first quarter. The pipeline visibility and reminders were game-changers." - Sarah M., Event Manager

Keep up the great work!
The SponsorFlow Team
  `,
});

export const getDay7CheckInEmail = (userName: string): EmailTemplate => ({
  subject: 'How are things going with SponsorFlow? 👋',
  html: `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Check-in from SponsorFlow</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #ffffff; padding: 40px 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h1 style="color: #1f2937; font-size: 24px; margin-bottom: 20px;">How's It Going?</h1>

          <p style="font-size: 16px; margin-bottom: 20px;">Hi ${userName},</p>

          <p style="font-size: 16px; margin-bottom: 20px;">
            It's been a week since you joined SponsorFlow. We wanted to check in and see how things are going!
          </p>

          <p style="font-size: 16px; margin-bottom: 20px;">
            Do you have any questions or need help with anything? We're here to support you.
          </p>

          <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; margin: 20px 0; border-radius: 4px;">
            <h3 style="margin-top: 0; color: #047857;">📚 Helpful Resources</h3>
            <ul style="margin: 0; padding-left: 20px;">
              <li style="margin-bottom: 10px;"><a href="https://docs.sponsorflow.com" style="color: #047857;">Documentation & Guides</a></li>
              <li style="margin-bottom: 10px;"><a href="https://sponsorflow.com/blog" style="color: #047857;">Sponsorship Best Practices</a></li>
              <li style="margin-bottom: 10px;"><a href="https://sponsorflow.com/webinars" style="color: #047857;">Live Training Webinars</a></li>
            </ul>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="mailto:support@sponsorflow.com" style="display: inline-block; background: #3b82f6; color: white; padding: 14px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-right: 10px;">
              Get Help
            </a>
            <a href="https://calendly.com/sponsorflow/demo" style="display: inline-block; background: #10b981; color: white; padding: 14px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
              Schedule a Call
            </a>
          </div>

          <p style="font-size: 16px; margin-bottom: 0;">
            We're always happy to help!<br>
            The SponsorFlow Team
          </p>
        </div>
      </body>
    </html>
  `,
  text: `
How's It Going?

Hi ${userName},

It's been a week since you joined SponsorFlow. We wanted to check in and see how things are going!

Do you have any questions or need help with anything? We're here to support you.

📚 Helpful Resources:
- Documentation & Guides: https://docs.sponsorflow.com
- Sponsorship Best Practices: https://sponsorflow.com/blog
- Live Training Webinars: https://sponsorflow.com/webinars

Get help: mailto:support@sponsorflow.com
Schedule a call: https://calendly.com/sponsorflow/demo

We're always happy to help!
The SponsorFlow Team
  `,
});

export const getTeamInviteEmail = (
  inviterName: string,
  organizationName: string,
  inviteLink: string
): EmailTemplate => ({
  subject: `${inviterName} invited you to join ${organizationName} on SponsorFlow`,
  html: `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Team Invitation</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #ffffff; padding: 40px 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h1 style="color: #1f2937; font-size: 24px; margin-bottom: 20px;">You've Been Invited!</h1>

          <p style="font-size: 16px; margin-bottom: 20px;">
            ${inviterName} has invited you to join <strong>${organizationName}</strong> on SponsorFlow.
          </p>

          <p style="font-size: 16px; margin-bottom: 20px;">
            SponsorFlow is a powerful platform for managing sponsorships, tracking deals, and collaborating with your team.
          </p>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${inviteLink}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
              Accept Invitation
            </a>
          </div>

          <p style="font-size: 14px; color: #6b7280; margin-bottom: 0;">
            This invitation link will expire in 7 days.
          </p>
        </div>
      </body>
    </html>
  `,
  text: `
You've Been Invited!

${inviterName} has invited you to join ${organizationName} on SponsorFlow.

SponsorFlow is a powerful platform for managing sponsorships, tracking deals, and collaborating with your team.

Accept your invitation: ${inviteLink}

This invitation link will expire in 7 days.
  `,
});
