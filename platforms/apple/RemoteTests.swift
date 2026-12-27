import XCTest

final class RemoteTests: XCTestCase {
    func testPlayAndReturn() throws {
        continueAfterFailure = false
        let app = XCUIApplication()
        app.launchArguments.append("-verifyPlayback")
        app.launch()
        addTeardownBlock {
            let frame = XCTAttachment(screenshot:XCUIScreen.main.screenshot())
            frame.name = "Last simulator frame"
            frame.lifetime = .deleteOnSuccess
            self.add(frame)
        }
        let test = app.buttons["Test player"]
        XCTAssertTrue(test.waitForExistence(timeout: 25))
        let remote = XCUIRemote.shared
        if !test.hasFocus { remote.press(.up) }
        if !test.hasFocus { remote.press(.left) }
        XCTAssertTrue(test.hasFocus)
        remote.press(.select)
        let advanced = app.staticTexts["clip.advanced"]
        XCTAssertTrue(advanced.waitForExistence(timeout:20), "Expected AVPlayer time to advance past one second")
        let capture = XCTAttachment(screenshot:XCUIScreen.main.screenshot())
        capture.name = "Silent test clip"
        capture.lifetime = .keepAlways
        add(capture)
        remote.press(.menu)
        XCTAssertTrue(advanced.waitForNonExistence(timeout:12))
        let focused = expectation(for:NSPredicate(format:"hasFocus == true"),evaluatedWith:test)
        wait(for:[focused],timeout:12)
    }
}
