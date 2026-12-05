/*
 * Copyright (C) Ascensio System SIA, 2009-2026
 *
 * This program is a free software product. You can redistribute it and/or
 * modify it under the terms of the GNU Affero General Public License (AGPL)
 * version 3 as published by the Free Software Foundation, together with the
 * additional terms provided in the LICENSE file.
 *
 * This program is distributed WITHOUT ANY WARRANTY; without even the implied
 * warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. For
 * details, see the GNU AGPL at: https://www.gnu.org/licenses/agpl-3.0.html
 *
 * You can contact Ascensio System SIA by email at info@onlyoffice.com
 * or by postal mail at 20A-6 Ernesta Birznieka-Upisha Street, Riga,
 * LV-1050, Latvia, European Union.
 *
 * The interactive user interfaces in modified versions of the Program
 * are required to display Appropriate Legal Notices in accordance with
 * Section 5 of the GNU AGPL version 3.
 *
 * No trademark rights are granted under this License.
 *
 * All non-code elements of the Product, including illustrations,
 * icon sets, and technical writing content, are licensed under the
 * Creative Commons Attribution-ShareAlike 4.0 International License:
 * https://creativecommons.org/licenses/by-sa/4.0/legalcode
 *
 * This license applies only to such non-code elements and does not
 * modify or replace the licensing terms applicable to the Program's
 * source code, which remains licensed under the GNU Affero General
 * Public License v3.
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/*
 * SPDX-FileCopyrightText: Euro-Office contributors
 * SPDX-FileCopyrightText: Halo Business
 * Modified by Halo Business, see MODIFICATIONS.txt
 */
//
//  ASCLinguist.m
//  ONLYOFFICE
//
//  Created by Maxim Kadushkin on 03.02.2022.
//  Copyright © 2022 Ascensio System SIA. All rights reserved.
//

#import "ASCLinguist.h"
#import "ASCConstants.h"
#import <Carbon/Carbon.h>

@implementation ASCLinguist

static BOOL uiLayoutDirectionRTL = NO;

+ (NSString *)appleLocaleForLanguageCode:(NSString *)langCode {
    NSUserDefaults *defaults = [NSUserDefaults standardUserDefaults];
    NSString *sysLocale = [defaults persistentDomainForName:NSGlobalDomain][@"AppleLocale"];
    if ( !sysLocale || [sysLocale length] == 0 )
        sysLocale = [defaults stringForKey:@"AppleLocale"];

    NSString *lang = [[langCode componentsSeparatedByCharactersInSet:[NSCharacterSet characterSetWithCharactersInString:@"-_"]] firstObject];
    if ( [lang length] > 0 && [sysLocale length] > 0 ) {
        NSDictionary *parts = [NSLocale componentsFromLocaleIdentifier:sysLocale];
        NSString *region = parts[NSLocaleCountryCode];
        if ( [region length] > 0 )
            return [NSString stringWithFormat:@"%@_%@", [lang lowercaseString], [region uppercaseString]];
    }

    return langCode;
}

+ (void)init {
    NSUserDefaults *defaults = [NSUserDefaults standardUserDefaults];
    if ( ![defaults objectForKey:ASCUserUILanguage] ) {
        // Clear any previously persisted app-domain overrides so [NSLocale preferredLanguages]
        // reflects the current macOS system language preference on launch.
        [defaults removeObjectForKey:@"AppleLanguages"];
        [defaults removeObjectForKey:@"AppleLocale"];
    }

    NSString *langCode = [ASCLinguist appLanguageCode];
    NSString *appleLocale = [ASCLinguist appleLocaleForLanguageCode:langCode];
    [defaults setObject:[NSArray arrayWithObject:langCode] forKey:@"AppleLanguages"];
    [defaults setObject:appleLocale forKey:@"AppleLocale"];
    [defaults synchronize];

    uiLayoutDirectionRTL = [NSLocale characterDirectionForLanguage:langCode] == NSLocaleLanguageDirectionRightToLeft;
    if ( uiLayoutDirectionRTL ) {
        [defaults setObject:@"YES" forKey:@"AppleTextDirection"];
        [defaults setObject:@"YES" forKey:@"NSForceRightToLeftWritingDirection"];

        [defaults removeObjectForKey:@"NSForceLeftToRightWritingDirection"];
    } else {
        [defaults removeObjectForKey:@"AppleTextDirection"];
        [defaults removeObjectForKey:@"NSForceRightToLeftWritingDirection"];

        [defaults setObject:@"YES" forKey:@"NSForceLeftToRightWritingDirection"];
    }
}

+ (NSString *)appLanguageCode {
    NSString * uiLang = [[NSUserDefaults standardUserDefaults] objectForKey:ASCUserUILanguage];
    if ( uiLang && [uiLang length] > 0 ) {
        if ( [uiLang length] < 3 ) {
            NSString * lower = [uiLang lowercaseString];
            if ( [lower isEqualToString:@"id"] )
                return @"id-ID";
            if ( [lower isEqualToString:@"en"] )
                return @"en-US";
            return [NSString stringWithFormat:@"%@-%@", lower, [uiLang uppercaseString]];
        }
        return uiLang;
    }

    NSString * topLang = [[[NSLocale preferredLanguages] firstObject] lowercaseString];
    if ( [topLang isEqualToString:@"id"] || [topLang hasPrefix:@"id-"] || [topLang hasPrefix:@"id_"] )
        return @"id-ID";

    return @"en-US";
}

+ (void)setAppLanguageCode:(NSString *)langCode {
    NSString *appleLocale = [ASCLinguist appleLocaleForLanguageCode:langCode];
    [[NSUserDefaults standardUserDefaults] setObject:langCode forKey:ASCUserUILanguage];
    [[NSUserDefaults standardUserDefaults] setObject:[NSArray arrayWithObject:langCode] forKey:@"AppleLanguages"];
    [[NSUserDefaults standardUserDefaults] setObject:appleLocale forKey:@"AppleLocale"];

    [[NSUserDefaults standardUserDefaults] synchronize];
}

+ (BOOL)isUILayoutDirectionRtl {
    return uiLayoutDirectionRTL;
}

+ (NSDictionary *)keyboardLanguages {
    NSMutableDictionary * outdict = [NSMutableDictionary dictionary];
    CFArrayRef sourceList = TISCreateInputSourceList(NULL, false);
    if ( sourceList ) {
        CFIndex count = CFArrayGetCount(sourceList);
        for (CFIndex i = 0; i < count; i++) {
            TISInputSourceRef source = (TISInputSourceRef)CFArrayGetValueAtIndex(sourceList, i);

            // Get only keyboard input sources
            CFTypeRef type = TISGetInputSourceProperty(source, kTISPropertyInputSourceType);
            if ( CFEqual(type, kTISTypeKeyboardLayout) || CFEqual(type, kTISTypeKeyboardInputMode) ) {
                // Get the language codes (ISO 639 format)
                CFArrayRef languages = TISGetInputSourceProperty(source, kTISPropertyInputSourceLanguages);
                if ( languages && CFArrayGetCount(languages) > 0 ) {
                    // Get the first language code (usually the primary one)
                    CFStringRef firstLang = CFArrayGetValueAtIndex(languages, 0);
                    NSString *langString = (__bridge NSString *)firstLang;

                    NSString *name = nil;
                    NSLocale *locale = [NSLocale localeWithLocaleIdentifier:langString];
                    if (locale) {
                        name = [locale displayNameForKey:NSLocaleIdentifier value:langString];
                        if (name) {
                            name = [name capitalizedString];
                        }
                    }
                    
                    if (!name) {
                        CFStringRef localizedName = (CFStringRef)TISGetInputSourceProperty(source, kTISPropertyLocalizedName);
                        name = (__bridge NSString *)localizedName;
                    }
                    outdict[langString] = name;
//                    NSArray *components = [langString componentsSeparatedByString:@"-"];
//                    NSString *languageCode = components[0];
//                    if (components.count > 1) {
//                        NSString *region = components[1];
//                        NSLog(@"Language: %@ (ISO code: %@-%@)", name, languageCode, region);
//                    }
                }
            }
        }

        CFRelease(sourceList);
    }

    return outdict;
}

+ (NSDictionary *)availableLanguages {
    return @{
        @"en-US": @{@"name": @"English (United States)", @"enname": @""},
        @"id-ID": @{@"name": @"Bahasa Indonesia", @"enname": @"Indonesian"}
    };
}

@end
