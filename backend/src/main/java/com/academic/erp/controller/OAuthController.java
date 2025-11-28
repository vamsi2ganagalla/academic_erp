package com.academic.erp.controller;

import jakarta.servlet.http.HttpSession;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/oauth")
public class OAuthController {

    @GetMapping("/user")
    public Map<String, Object> getOAuthUser(@AuthenticationPrincipal OAuth2User oauth2User, HttpSession session) {
        if (oauth2User == null) {
            return Map.of("authenticated", false);
        }

        String email = oauth2User.getAttribute("email");
        String name = oauth2User.getAttribute("name");
        String picture = oauth2User.getAttribute("picture");

        // Check if email contains "accounts" or "finance"
        boolean isValidEmail = email != null && 
                (email.toLowerCase().contains("accounts") || email.toLowerCase().contains("finance"));

        if (isValidEmail) {
            // Store email in session for login page
            session.setAttribute("oauthEmail", email);
            session.setAttribute("oauthName", name);
            session.setAttribute("oauthPicture", picture);
            
            return Map.of(
                    "authenticated", true,
                    "valid", true,
                    "email", email,
                    "name", name != null ? name : "",
                    "picture", picture != null ? picture : ""
            );
        } else {
            return Map.of(
                    "authenticated", true,
                    "valid", false,
                    "email", email,
                    "message", "Invalid email. Email does not belong to accounts or finance department."
            );
        }
    }

    @GetMapping("/login")
    public Map<String, String> initiateLogin() {
        return Map.of("redirectUrl", "/oauth2/authorization/google");
    }
}

