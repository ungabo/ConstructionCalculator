using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Win32;

namespace ConstructionCalc
{
    public sealed class CalculatorForm : Form
    {
        private readonly WebBrowser browser;

        public CalculatorForm()
        {
            Text = "Construction Calculator";
            Width = 760;
            Height = 820;
            MinimumSize = new Size(380, 600);
            StartPosition = FormStartPosition.CenterScreen;

            TryEnableModernBrowserMode();

            browser = new WebBrowser
            {
                Dock = DockStyle.Fill,
                ScriptErrorsSuppressed = false,
                AllowWebBrowserDrop = false,
                IsWebBrowserContextMenuEnabled = true,
                WebBrowserShortcutsEnabled = true
            };

            Controls.Add(browser);
            Load += OnLoad;
        }

        private void OnLoad(object sender, EventArgs e)
        {
            var appPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "App", "index.html");
            if (!File.Exists(appPath))
            {
                appPath = Path.GetFullPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "..", "..", "..", "App", "index.html"));
            }

            if (File.Exists(appPath))
            {
                browser.Navigate(new Uri(appPath));
                return;
            }

            browser.DocumentText = "<html><body style='font-family:Segoe UI,Arial;padding:24px'><h1>Calculator assets missing</h1><p>The App folder was not copied next to the executable.</p></body></html>";
        }

        private static void TryEnableModernBrowserMode()
        {
            try
            {
                var module = Process.GetCurrentProcess().MainModule;
                var exeName = module != null
                    ? Path.GetFileName(module.FileName)
                    : Assembly.GetExecutingAssembly().GetName().Name + ".exe";

                using (var key = Registry.CurrentUser.CreateSubKey(
                    @"Software\Microsoft\Internet Explorer\Main\FeatureControl\FEATURE_BROWSER_EMULATION"))
                {
                    if (key != null)
                    {
                        key.SetValue(exeName, 11001, RegistryValueKind.DWord);
                    }
                }
            }
            catch
            {
                // The app still runs if registry policy blocks browser emulation changes.
            }
        }
    }
}
