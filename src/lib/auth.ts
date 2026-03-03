import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserAttribute,
  CognitoUserSession,
} from "amazon-cognito-identity-js";

// ── Pool config ──────────────────────────────────────────

const poolData = {
  UserPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID!,
  ClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID!,
};

const userPool = new CognitoUserPool(poolData);

// ── Sign Up ──────────────────────────────────────────────

export interface SignUpInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export function signUp({ email, password, firstName, lastName }: SignUpInput): Promise<string> {
  const attributes = [
    new CognitoUserAttribute({ Name: "email", Value: email }),
    new CognitoUserAttribute({ Name: "given_name", Value: firstName }),
    new CognitoUserAttribute({ Name: "family_name", Value: lastName }),
  ];

  return new Promise((resolve, reject) => {
    userPool.signUp(email, password, attributes, [], (err, result) => {
      if (err) return reject(err);
      // result.userSub is the Cognito user ID
      resolve(result!.userSub);
    });
  });
}

// ── Confirm Sign Up (email verification) ─────────────────

export function confirmSignUp(email: string, code: string): Promise<void> {
  const cognitoUser = new CognitoUser({ Username: email, Pool: userPool });

  return new Promise((resolve, reject) => {
    cognitoUser.confirmRegistration(code, true, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

// ── Sign In ──────────────────────────────────────────────

export function signIn(email: string, password: string): Promise<CognitoUserSession> {
  const cognitoUser = new CognitoUser({ Username: email, Pool: userPool });
  const authDetails = new AuthenticationDetails({ Username: email, Password: password });

  return new Promise((resolve, reject) => {
    cognitoUser.authenticateUser(authDetails, {
      onSuccess: (session) => resolve(session),
      onFailure: (err) => reject(err),
    });
  });
}

// ── Sign Out ─────────────────────────────────────────────

export function signOut(): void {
  const currentUser = userPool.getCurrentUser();
  if (currentUser) currentUser.signOut();
}

// ── Get Current Session ──────────────────────────────────

export function getCurrentSession(): Promise<CognitoUserSession | null> {
  const currentUser = userPool.getCurrentUser();
  if (!currentUser) return Promise.resolve(null);

  return new Promise((resolve, reject) => {
    currentUser.getSession((err: Error | null, session: CognitoUserSession | null) => {
      if (err) return reject(err);
      resolve(session);
    });
  });
}

// ── Get Current User Attributes ──────────────────────────

export interface CognitoUserInfo {
  sub: string; // Cognito user ID
  email: string;
  firstName: string;
  lastName: string;
}

export function getCurrentUser(): Promise<CognitoUserInfo | null> {
  const currentUser = userPool.getCurrentUser();
  if (!currentUser) return Promise.resolve(null);

  return new Promise((resolve, reject) => {
    currentUser.getSession((err: Error | null, session: CognitoUserSession | null) => {
      if (err || !session) return resolve(null);

      currentUser.getUserAttributes((attrErr, attributes) => {
        if (attrErr || !attributes) return reject(attrErr);

        const attr = (name: string) =>
          attributes.find((a) => a.getName() === name)?.getValue() ?? "";

        resolve({
          sub: attr("sub"),
          email: attr("email"),
          firstName: attr("given_name"),
          lastName: attr("family_name"),
        });
      });
    });
  });
}

// ── Get ID Token (for API auth headers) ──────────────────

export async function getIdToken(): Promise<string | null> {
  const session = await getCurrentSession();
  if (!session) return null;
  return session.getIdToken().getJwtToken();
}
